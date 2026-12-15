import 'dotenv/config';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/server.js';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';

let server;
let baseUrl;
const createdEmails = [];

const postJson = async (path, body, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const data = await response.json();
  return { status: response.status, data };
};

const getJson = async (path, token) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${path}`, { headers });
  const data = await response.json();
  return { status: response.status, data };
};

describe('FundedSpark Week 1 Backend API & Auth Tests', () => {
  before(async () => {
    await connectDB();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}/api`;
  });

  after(async () => {
    if (createdEmails.length > 0) {
      await User.deleteMany({ email: { $in: createdEmails } });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
  });

  it('GET /api/health returns 200 OK with status and ISO timestamp', async () => {
    const { status, data } = await getJson('/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'ok');
    assert.ok(data.timestamp);
    assert.ok(!Number.isNaN(Date.parse(data.timestamp)));
  });

  it('POST /api/auth/register creates trader user, hashes password (10 rounds), and issues 24h JWT', async () => {
    const email = `week1.trader.${Date.now()}@fundedspark.test`;
    createdEmails.push(email);
    const plainPassword = 'Password123!';

    const { status, data } = await postJson('/auth/register', {
      name: 'John Doe',
      email: `  ${email.toUpperCase()}  `,
      password: plainPassword,
      country: 'India',
      role: 'admin', // Must be ignored; public registration must default to trader
    });

    assert.equal(status, 201);
    assert.ok(data.token);
    assert.equal(data.user.name, 'John Doe');
    assert.equal(data.user.email, email);
    assert.equal(data.user.country, 'India');
    assert.equal(data.user.role, 'trader');
    assert.equal(data.user.password, undefined);

    // Verify stored hash in MongoDB
    const storedUser = await User.findById(data.user.id).select('+password');
    assert.ok(storedUser);
    assert.notEqual(storedUser.password, plainPassword);
    assert.equal(bcrypt.getRounds(storedUser.password), 10);
    assert.equal(await bcrypt.compare(plainPassword, storedUser.password), true);

    // Verify JWT payload and 24h expiry
    const decoded = jwt.verify(data.token, process.env.JWT_SECRET);
    assert.equal(decoded.id, data.user.id);
    assert.equal(decoded.role, 'trader');
    assert.equal(decoded.exp - decoded.iat, 24 * 60 * 60);
  });

  it('POST /api/auth/register rejects duplicate email with 400', async () => {
    const email = createdEmails[0];
    const { status, data } = await postJson('/auth/register', {
      name: 'Duplicate User',
      email,
      password: 'Password123!',
      country: 'India',
    });

    assert.equal(status, 400);
    assert.ok(data.message);
  });

  it('POST /api/auth/register rejects missing name with 400', async () => {
    const { status } = await postJson('/auth/register', {
      email: `noname.${Date.now()}@fundedspark.test`,
      password: 'Password123!',
      country: 'India',
    });
    assert.equal(status, 400);
  });

  it('POST /api/auth/register rejects invalid email with 400', async () => {
    const { status } = await postJson('/auth/register', {
      name: 'Invalid Email',
      email: 'not-an-email',
      password: 'Password123!',
      country: 'India',
    });
    assert.equal(status, 400);
  });

  it('POST /api/auth/register rejects short password (<8 chars) with 400', async () => {
    const { status } = await postJson('/auth/register', {
      name: 'Short Pass',
      email: `short.${Date.now()}@fundedspark.test`,
      password: 'short',
      country: 'India',
    });
    assert.equal(status, 400);
  });

  it('POST /api/auth/register rejects missing country with 400', async () => {
    const { status } = await postJson('/auth/register', {
      name: 'No Country',
      email: `nocountry.${Date.now()}@fundedspark.test`,
      password: 'Password123!',
    });
    assert.equal(status, 400);
  });

  it('POST /api/auth/login succeeds with valid credentials and returns 24h JWT', async () => {
    const email = createdEmails[0];
    const { status, data } = await postJson('/auth/login', {
      email,
      password: 'Password123!',
    });

    assert.equal(status, 200);
    assert.ok(data.token);
    assert.equal(data.user.email, email);
    assert.equal(data.user.role, 'trader');
    assert.equal(data.user.password, undefined);

    const decoded = jwt.verify(data.token, process.env.JWT_SECRET);
    assert.equal(decoded.id, data.user.id);
    assert.equal(decoded.role, 'trader');
    assert.equal(decoded.exp - decoded.iat, 24 * 60 * 60);
  });

  it('POST /api/auth/login returns 401 for incorrect password', async () => {
    const email = createdEmails[0];
    const { status, data } = await postJson('/auth/login', {
      email,
      password: 'WrongPassword123!',
    });

    assert.equal(status, 401);
    assert.ok(data.message);
  });

  it('POST /api/auth/login returns 401 for unknown email', async () => {
    const { status, data } = await postJson('/auth/login', {
      email: `unknown.${Date.now()}@fundedspark.test`,
      password: 'Password123!',
    });

    assert.equal(status, 401);
    assert.ok(data.message);
  });

  it('GET /api/auth/me returns 401 without token', async () => {
    const { status } = await getJson('/auth/me');
    assert.equal(status, 401);
  });

  it('GET /api/auth/me returns 401 with invalid token', async () => {
    const { status } = await getJson('/auth/me', 'invalid.jwt.token');
    assert.equal(status, 401);
  });

  it('GET /api/auth/me returns 200 with valid token', async () => {
    const email = createdEmails[0];
    const loginRes = await postJson('/auth/login', {
      email,
      password: 'Password123!',
    });

    const { status, data } = await getJson('/auth/me', loginRes.data.token);
    assert.equal(status, 200);
    assert.equal(data.user.email, email);
    assert.equal(data.user.role, 'trader');
    assert.equal(data.user.password, undefined);
  });
});
