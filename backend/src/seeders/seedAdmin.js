const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { User } = require('../models');

async function seedAdmin() {
  const existingAdmin = await User.findOne({ email: env.adminEmail });

  if (existingAdmin) {
    return existingAdmin;
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);

  return User.create({
    name: env.adminName,
    email: env.adminEmail,
    passwordHash,
    role: 'admin',
  });
}

module.exports = seedAdmin;
