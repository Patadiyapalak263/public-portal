import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatUser = (user) => ({
  id: user._id ? user._id.toString() : user.id,
  name: user.name,
  email: user.email,
  country: user.country,
  role: user.role,
});

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, country } = req.body ?? {};
    const errors = {};

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';
    const trimmedCountry = typeof country === 'string' ? country.trim() : '';

    if (!trimmedName) {
      errors.name = 'Name is required';
    }

    if (!normalizedEmail) {
      errors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = 'Please provide a valid email address';
    }

    if (!rawPassword) {
      errors.password = 'Password is required';
    } else if (rawPassword.length < 8) {
      errors.password = 'Password must be at least 8 characters long';
    }

    if (!trimmedCountry) {
      errors.country = 'Country is required';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: Object.values(errors)[0],
        errors,
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        message: 'An account with this email already exists',
        errors: { email: 'An account with this email already exists' },
      });
    }

    // Force default 'trader' role regardless of any role value in request body
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: rawPassword,
      country: trimmedCountry,
      role: 'trader',
    });

    const token = generateToken(user);

    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!normalizedEmail || !rawPassword) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await user.comparePassword(rawPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

export const getMe = async (req, res) => {
  return res.status(200).json({
    user: req.user,
  });
};
