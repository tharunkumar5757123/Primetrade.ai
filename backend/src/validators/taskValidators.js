const { body, param } = require('express-validator');

const taskIdValidator = [
  param('taskId').isUUID().withMessage('A valid task id is required.'),
];

const taskCreateValidator = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters.'),
  body('description').trim().isLength({ min: 5, max: 1000 }).withMessage('Description must be between 5 and 1000 characters.'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Status must be todo, in_progress, or done.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high.'),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Due date must be a valid ISO date.'),
];

const taskUpdateValidator = [
  ...taskIdValidator,
  body('title').optional().trim().isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters.'),
  body('description').optional().trim().isLength({ min: 5, max: 1000 }).withMessage('Description must be between 5 and 1000 characters.'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Status must be todo, in_progress, or done.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high.'),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Due date must be a valid ISO date.'),
];

module.exports = {
  taskIdValidator,
  taskCreateValidator,
  taskUpdateValidator,
};
