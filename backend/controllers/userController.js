import * as userService from '../services/userService.js';
import * as authService from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.userId);
  res.json({ success: true, data: { user } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.userId, req.body);
  res.json({ success: true, message: 'Profile updated.', data: { user } });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.userId, req.body);
  res.json({ success: true, message: 'Password changed.' });
});
