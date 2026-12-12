import * as authService from '../services/authService.js';
import * as userModel from '../models/userModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound } from '../utils/AppError.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  res.status(201).json({ success: true, message: 'Account created.', data: { user, token } });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  res.json({ success: true, message: 'Signed in.', data: { user, token } });
});

export const me = asyncHandler(async (req, res) => {
  const user = await userModel.findById(req.userId);
  if (!user) throw notFound('User not found.');
  res.json({ success: true, data: { user: userModel.toPublicUser(user) } });
});
