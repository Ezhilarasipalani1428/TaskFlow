import * as dashboardService from '../services/dashboardService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const stats = asyncHandler(async (req, res) => {
  const data = await dashboardService.getStats(req.userId);
  res.json({ success: true, data });
});

export const activity = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 30);
  const data = await dashboardService.getActivity(req.userId, limit);
  res.json({ success: true, data });
});
