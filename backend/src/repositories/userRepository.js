const User = require('../models/User');

/** LAYER 3 — Data Repository for User. Pure data access only. */

function createUser(data) {
  return User.create(data);
}

function findByEmailOrUsername(email, username) {
  return User.findOne({ $or: [{ email }, { username }] });
}

// Explicitly select password since the schema hides it by default (select: false)
function findByEmailWithPassword(email) {
  return User.findOne({ email }).select('+password');
}

function findById(id) {
  return User.findById(id);
}

function findByIdWithPassword(id) {
  return User.findById(id).select('+password');
}

function updateById(id, data) {
  return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

module.exports = {
  createUser,
  findByEmailOrUsername,
  findByEmailWithPassword,
  findById,
  findByIdWithPassword,
  updateById,
};
