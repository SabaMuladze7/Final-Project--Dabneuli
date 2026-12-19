import { Router } from 'express';
import { register, login, google, me } from '../controllers/authController.js';
import { registerRules, loginRules, googleRules } from '../validators/auth.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const r = Router();
r.post('/register', authLimiter, registerRules, validate, register);
r.post('/login', authLimiter, loginRules, validate, login);
r.post('/google', authLimiter, googleRules, validate, google);
r.get('/me', requireAuth, me);
export default r;
