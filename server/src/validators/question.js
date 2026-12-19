import { body, param, query } from 'express-validator';
import { LECTURE_IDS } from '../models/Question.js';

const text = body('text').isString().trim()
  .isLength({ min: 3, max: 300 }).withMessage('კითხვა 3–300 სიმბოლო უნდა იყოს.');
const id = param('id').isMongoId().withMessage('არასწორი იდენტიფიკატორი.');

export const listRules = [
  query('lecture').isIn(LECTURE_IDS).withMessage('ასეთი ლექცია არ არსებობს.'),
];
export const createRules = [
  body('lecture').isIn(LECTURE_IDS).withMessage('ასეთი ლექცია არ არსებობს.'),
  text,
];
export const updateRules = [id, text];
export const idRules = [id];
