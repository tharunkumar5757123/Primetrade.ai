const express = require('express');
const { listTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { taskIdValidator, taskCreateValidator, taskUpdateValidator } = require('../validators/taskValidators');

const router = express.Router();

router.use(requireAuth);
router.get('/', listTasks);
router.get('/:taskId', taskIdValidator, validate, getTask);
router.post('/', taskCreateValidator, validate, createTask);
router.put('/:taskId', taskUpdateValidator, validate, updateTask);
router.delete('/:taskId', taskIdValidator, validate, deleteTask);

module.exports = router;
