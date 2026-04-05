const { body } = require('express-validator');

const recordValidation = [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  body('notes').optional().trim(),
];

module.exports = { recordValidation };