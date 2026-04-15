const bcrypt = require('bcryptjs');
const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { signToken } = require('../utils/token');

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validated;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: 'user',
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      token,
      user: serializeUser(user),
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated;

  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user);

  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: serializeUser(user),
    },
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: serializeUser(req.user),
    },
  });
});

module.exports = {
  register,
  login,
  me,
};
