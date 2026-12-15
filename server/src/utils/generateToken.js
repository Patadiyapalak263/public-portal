import jwt from 'jsonwebtoken';

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }

  return jwt.sign(
    {
      id: user._id ? user._id.toString() : user.id,
      role: user.role,
    },
    secret,
    { expiresIn: '24h' }
  );
};

export default generateToken;
