import { rateLimit } from 'express-rate-limit';

const opts = (limit, minutes) => ({
  windowMs: minutes * 60 * 1000,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'ძალიან ბევრი მოთხოვნაა. სცადე ცოტა ხანში.' },
});

// Login/registration: slows down password guessing.
export const authLimiter = rateLimit(opts(20, 15));
// AI grading: every call costs money, and a whole class may share one school IP.
export const aiLimiter = rateLimit(opts(60, 1));
