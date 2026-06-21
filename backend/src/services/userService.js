const ApiError = require('../utils/ApiError');
const userRepo = require('../repositories/userRepository');

/** LAYER 2 — Profile & account business logic. */

async function getProfile(userId) {
  const user = await userRepo.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

async function updateProfile(userId, { fullName, phone, avatarUrl }) {
  const updates = {};
  if (fullName !== undefined) updates.fullName = fullName.trim();
  if (phone !== undefined) updates.phone = phone.trim();
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl.trim();

  const user = await userRepo.updateById(userId, updates);
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

async function changePassword(userId, { oldPassword, newPassword }) {
  if (!oldPassword || !newPassword) {
    throw ApiError.badRequest('oldPassword and newPassword are required');
  }
  if (newPassword.length < 8) {
    throw ApiError.badRequest('New password must be at least 8 characters');
  }

  const user = await userRepo.findByIdWithPassword(userId);
  if (!user) throw ApiError.notFound('User not found');

  const matches = await user.comparePassword(oldPassword);
  if (!matches) {
    throw ApiError.unauthorized('Old password is incorrect');
  }

  user.password = newPassword; // re-hashed by pre('save') hook
  await user.save();
}

module.exports = { getProfile, updateProfile, changePassword };
