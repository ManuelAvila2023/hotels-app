import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const verifyToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized: No token provided' }); // Unauthorized | No token provided
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') return res.status(401).json({ error: 'Unauthorized: Token expired' }); // Unauthorized | Token expired
    return res.status(401).json({ error: 'Unauthorized: Invalid token' }); // Unauthorized | Invalid token
  }
};