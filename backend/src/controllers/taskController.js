const { Task, User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

function ownerFilter(user) {
  return user.role === 'admin' ? {} : { ownerId: user.id };
}

const listTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find(ownerFilter(req.user))
    .sort({ createdAt: -1 })
    .populate({
      path: 'owner',
      select: 'name email role',
      model: User,
    });

  res.json({
    success: true,
    data: tasks,
  });
});

const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.validated.taskId,
    ...ownerFilter(req.user),
  }).populate({
    path: 'owner',
    select: 'name email role',
    model: User,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  res.json({
    success: true,
    data: task,
  });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.validated,
    ownerId: req.user.id,
  });

  const createdTask = await Task.findById(task.id).populate({
    path: 'owner',
    select: 'name email role',
    model: User,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: createdTask,
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const { taskId, ...updates } = req.validated;
  const task = await Task.findOne({ _id: taskId, ...ownerFilter(req.user) });

  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  Object.assign(task, updates);
  await task.save();

  const updatedTask = await Task.findById(task.id).populate({
    path: 'owner',
    select: 'name email role',
    model: User,
  });

  res.json({
    success: true,
    message: 'Task updated successfully.',
    data: updatedTask,
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.validated.taskId, ...ownerFilter(req.user) });

  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  await task.deleteOne();

  res.json({
    success: true,
    message: 'Task deleted successfully.',
  });
});

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};
