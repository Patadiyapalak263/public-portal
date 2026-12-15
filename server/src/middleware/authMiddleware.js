import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Not authorized, missing bearer token',
    });
  }

  const token = authHeader.split(' ')[1]?.trim();

  if (!token) {
    return res.status(401).json({
      message: 'Not authorized, missing bearer token',
    });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({
      message: 'Server authentication configuration error',
    });
  }

  try {
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: 'Not authorized, user no longer exists',
      });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      country: user.country,
      role: user.role,
    };

    next();
  } catch {
    return res.status(401).json({
      message: 'Not authorized, invalid or expired token',
    });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden, insufficient permissions',
      });
    }
    next();
  };
};
