import { body } from 'express-validator';

const str = (field, max) => body(field).optional().isString().isLength({ max })
  .withMessage(`${field}: მაქსიმუმ ${max} სიმბოლო.`);

export const evalRules = [
  body('mode').optional().isIn(['open', 'why']).withMessage('mode უნდა იყოს open ან why.'),
  body('answer').isString().trim().isLength({ min: 1, max: 800 })
    .withMessage('პასუხი 1–800 სიმბოლო უნდა იყოს.'),
  str('profession', 60),
  str('context', 600),
  str('question', 400),
  str('hint', 400),
  str('choice', 300),
];
