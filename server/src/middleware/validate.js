import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

// Runs after the express-validator rules of a route. If any rule failed, stops with 400
// and lists the problems per field, so the client can show them next to the inputs.
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const fields = {};
  for (const e of result.array()) if (e.type === 'field' && !fields[e.path]) fields[e.path] = e.msg;
  throw ApiError.badRequest('შეამოწმე შეყვანილი მონაცემები.', fields);
}
