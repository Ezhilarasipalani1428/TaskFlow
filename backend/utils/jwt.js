import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signToken(userId, remember = false) {
  const expiresIn = remember ? env.jwtRememberExpiresIn : env.jwtExpiresIn;
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn,
    issuer: 'taskflow',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, { issuer: 'taskflow' });
}
