import { Router } from 'express';
import { list, create, update, remove, toggleVote } from '../controllers/questionController.js';
import { listRules, createRules, updateRules, idRules } from '../validators/question.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

// The lecture room is for logged-in students only, so every route here is protected.
const r = Router();
r.use(requireAuth);
r.get('/', listRules, validate, list);
r.post('/', createRules, validate, create);
r.patch('/:id', updateRules, validate, update);
r.delete('/:id', idRules, validate, remove);
r.post('/:id/vote', idRules, validate, toggleVote);
export default r;
