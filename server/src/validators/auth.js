import { body } from 'express-validator';

export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('სახელი 2–60 სიმბოლო უნდა იყოს.'),
  body('email').trim().isEmail().withMessage('ელფოსტა არასწორია.').normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .isLength({ min: 8, max: 72 }).withMessage('პაროლი 8–72 სიმბოლო უნდა იყოს.') // bcrypt uses up to 72 bytes
    .matches(/[A-Za-z]/).withMessage('პაროლში ერთი ასო მაინც უნდა იყოს.')
    .matches(/\d/).withMessage('პაროლში ერთი ციფრი მაინც უნდა იყოს.'),
];

export const loginRules = [
  body('email').trim().isEmail().withMessage('ელფოსტა არასწორია.').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().notEmpty().withMessage('შეიყვანე პაროლი.'),
];

export const googleRules = [
  body('credential').isString().isLength({ min: 20 }).withMessage('Google-ის ტოკენი აკლია.'),
];
