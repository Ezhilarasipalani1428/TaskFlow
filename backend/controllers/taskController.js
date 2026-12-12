import * as taskService from '../services/taskService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const data = await taskService.listTasks(req.userId, req.query);
  res.json({ success: true, data });
});

export const getOne = asyncHandler(async (req, res) => {
  const task = await taskService.getTask(req.userId, req.params.id);
  res.json({ success: true, data: { task } });
});

export const create = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.userId, req.body);
  res.status(201).json({ success: true, message: 'Task created.', data: { task } });
});

export const update = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.userId, req.params.id, req.body);
  res.json({ success: true, message: 'Task updated.', data: { task } });
});

export const remove = asyncHandler(async (req, res) => {
  const task = await taskService.deleteTask(req.userId, req.params.id);
  res.json({ success: true, message: 'Task deleted.', data: { task } });
});
