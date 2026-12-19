import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export const signToken = user =>
  jwt.sign({ sub: String(user._id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

// Protects a route: needs "Authorization: Bearer <token>" with a valid, unexpired JWT.
// On success the logged-in user is available as req.user in the next handlers.
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized('სესია ამოიწურა. თავიდან შედი ანგარიშზე.');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw ApiError.unauthorized();
  req.user = user;
  next();
}
