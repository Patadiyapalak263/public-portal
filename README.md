# FundedSpark Public Portal — BrainyBeam Technologies

Week 1 monorepo implementation for the **FundedSpark Public Portal**, featuring a React + Vite + Tailwind CSS frontend and an Express.js + MongoDB Atlas + JWT authentication backend.

## Project Structure

```text
FundedSpark/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/            # Axios client and API helpers
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── common/     # Navbar, Footer, Button, Input, Modal, Alert, FormCard
│   │   ├── context/        # AuthContext.jsx
│   │   ├── hooks/          # useAuth.js
│   │   ├── pages/          # Home, Login, Register, ForgotPassword, Dashboard
│   │   └── routes/         # ProtectedRoute.jsx
│   └── .env.example
├── server/                 # Node.js + Express + Mongoose backend (ESM)
│   ├── src/
│   │   ├── config/         # db.js (MongoDB Atlas connection)
│   │   ├── controllers/    # authController.js
│   │   ├── middleware/     # authMiddleware.js, errorMiddleware.js
│   │   ├── models/         # User.js
│   │   ├── routes/         # authRoutes.js, healthRoutes.js
│   │   ├── utils/          # generateToken.js
│   │   └── server.js
│   └── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Environment Configuration

1. **Backend (`server/.env`)** — copy `server/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/brainybeam_portal
   JWT_SECRET=replace_with_a_secure_random_secret
   ```

2. **Frontend (`client/.env`)** — copy `client/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

## Local Development

Install dependencies (root, client, and server):

```bash
npm install
npm --prefix client install
npm --prefix server install
```

Run both frontend (`http://localhost:5173`) and backend (`http://localhost:5000`) concurrently:

```bash
npm run dev
```

## API Endpoints

- `GET /api/health` — Health check (`{ status: "ok", timestamp }`)
- `POST /api/auth/register` — Register a new trader account (bcrypt 10 salt rounds, 24h JWT)
- `POST /api/auth/login` — Authenticate trader/admin user (24h JWT)
- `GET /api/auth/me` — Protected endpoint returning the authenticated user profile

## Testing & Verification

- **Frontend lint & build**:
  ```bash
  npm run lint
  npm run build
  ```
- **Backend automated test suite**:
  ```bash
  npm run test:server
  ```
