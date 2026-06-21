const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const userRepo = require('../repositories/userRepository');

/** LAYER 2 — Auth business logic. */

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' } // short-lived per spec
  );
}

async function register({ username, email, password }) {
  if (!username || !email || !password) {
    throw ApiError.badRequest('username, email and password are required');
  }
  if (password.length < 8) {
    throw ApiError.badRequest('Password must be at least 8 characters');
  }

  const existing = await userRepo.findByEmailOrUsername(email.toLowerCase(), username);
  if (existing) {
    throw ApiError.conflict('Email or username already in use');
  }

  // Hashing happens in the User model's pre('save') hook — service stays
  // unaware of bcrypt details, only enforces the business rule that it happens.
  const user = await userRepo.createUser({ username, email, password });
  const token = signToken(user);
  return { user, token };
}

async function login({ email, password }) {
  if (!email || !password) {
    throw ApiError.badRequest('email and password are required');
  }

  const user = await userRepo.findByEmailWithPassword(email.toLowerCase());
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = signToken(user);
  user.password = undefined; // strip before returning
  return { user, token };
}

module.exports = { register, login };
