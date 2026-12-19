import { Router } from 'express';
import { evaluate } from '../controllers/evalController.js';
import { evalRules } from '../validators/eval.js';
import { validate } from '../middleware/validate.js';
import { aiLimiter } from '../middleware/rateLimit.js';

// Public, like the simulator itself: anyone can try a profession without an account.
const r = Router();
r.post('/', aiLimiter, evalRules, validate, evaluate);
export default r;
