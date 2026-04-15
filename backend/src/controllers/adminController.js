const { User, Task } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find()
    .sort({ createdAt: -1 })
    .select('name email role createdAt updatedAt')
    .populate({
      path: 'tasks',
      select: 'status priority createdAt updatedAt',
      model: Task,
    });

  res.json({
    success: true,
    data: users,
  });
});

module.exports = {
  listUsers,
};
