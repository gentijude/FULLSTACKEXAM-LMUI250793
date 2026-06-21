const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');

// GET /api/users/me — protected
const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  res.status(200).json({ success: true, data: user });
});

// PUT /api/users/me — protected
const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  res.status(200).json({ success: true, data: user });
});

// PUT /api/users/me/password — protected
const changePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user.id, req.body);
  res.status(200).json({ success: true, message: 'Password updated successfully' });
});

module.exports = { getMe, updateMe, changePassword };
