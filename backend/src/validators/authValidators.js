const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be between 2 and 60 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('A valid email address is required.'),
  body('password')
    .isLength({ min: 8 })
    .matches(/[A-Z]/)
    .matches(/[a-z]/)
    .matches(/[0-9]/)
    .withMessage('Password must be at least 8 characters and include upper, lower, and numeric characters.'),
  body('role')
    .optional()
    .isIn(['user'])
    .withMessage('Public registration only supports the user role.'),
];

const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('A valid email address is required.'),
  body('password').isString().notEmpty().withMessage('Password is required.'),
];

module.exports = {
  registerValidator,
  loginValidator,
};
