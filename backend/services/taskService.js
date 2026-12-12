import * as taskModel from '../models/taskModel.js';
import * as activityModel from '../models/activityModel.js';
import { AppError, notFound } from '../utils/AppError.js';
import {
  CATEGORIES,
  PRIORITIES,
  SORTS,
  STATUSES,
  ValidationError,
  isDate,
  text,
  toMysqlDate,
} from '../utils/validation.js';
import { emitToUser } from '../realtime/socket.js';

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 5000;

/** Validate a create payload and return database ready values. */
export function validateCreate(body) {
  const errors = {};
  const values = {};

  const title = text(body.title);
  if (title.length === 0) errors.title = 'A task title is required.';
  else if (title.length > MAX_TITLE) errors.title = `Title must be ${MAX_TITLE} characters or fewer.`;
  values.title = title;

  const description = text(body.description);
  if (description.length > MAX_DESCRIPTION) {
    errors.description = `Description must be ${MAX_DESCRIPTION} characters or fewer.`;
  }
  values.description = description || null;

  values.priority = PRIORITIES.includes(body.priority) ? body.priority : 'medium';
  values.status = STATUSES.includes(body.status) ? body.status : 'todo';
  values.category = CATEGORIES.includes(body.category) ? body.category : 'other';

  if (body.dueDate) {
    if (!isDate(body.dueDate)) errors.dueDate = 'Enter a valid due date.';
    else values.dueDate = toMysqlDate(body.dueDate);
  } else {
    values.dueDate = null;
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  return values;
}

/** Validate an update payload. Only provided fields are changed. */
export function validateUpdate(body) {
  const errors = {};
  const values = {};

  if (body.title !== undefined) {
    const title = text(body.title);
    if (title.length === 0) errors.title = 'A task title is required.';
    else if (title.length > MAX_TITLE) errors.title = `Title must be ${MAX_TITLE} characters or fewer.`;
    else values.title = title;
  }

  if (body.description !== undefined) {
    const description = text(body.description);
    if (description.length > MAX_DESCRIPTION) {
      errors.description = `Description must be ${MAX_DESCRIPTION} characters or fewer.`;
    } else values.description = description || null;
  }

  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) errors.priority = 'Choose a valid priority.';
    else values.priority = body.priority;
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.status = 'Choose a valid status.';
    else values.status = body.status;
  }

  if (body.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) errors.category = 'Choose a valid category.';
    else values.category = body.category;
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') values.dueDate = null;
    else if (!isDate(body.dueDate)) errors.dueDate = 'Enter a valid due date.';
    else values.dueDate = toMysqlDate(body.dueDate);
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  return values;
}

/** Normalise list query params so bad input cannot break the SQL. */
export function parseListQuery(q = {}) {
  const filters = {};
  const filterValue = (value, allowed) =>
    typeof value === 'string' && value !== 'all' && allowed.includes(value) ? value : undefined;

  filters.search = typeof q.search === 'string' ? q.search.trim().slice(0, 120) : '';
  filters.status = filterValue(q.status, STATUSES);
  filters.priority = filterValue(q.priority, PRIORITIES);
  filters.category = filterValue(q.category, CATEGORIES);
  filters.due = ['today', 'overdue', 'week', 'none', 'upcoming'].includes(q.due) ? q.due : undefined;
  filters.sort = SORTS.includes(q.sort) ? q.sort : 'newest';

  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (typeof q.from === 'string' && dateRe.test(q.from)) filters.from = q.from;
  if (typeof q.to === 'string' && dateRe.test(q.to)) filters.to = q.to;

  const limit = Math.min(Math.max(Number(q.limit) || 100, 1), 200);
  const page = Math.max(Number(q.page) || 1, 1);
  return { filters, pagination: { limit, offset: (page - 1) * limit }, page };
}

export async function listTasks(userId, rawQuery) {
  const { filters, pagination, page } = parseListQuery(rawQuery);
  const { tasks, total } = await taskModel.list(userId, filters, pagination);
  return {
    tasks,
    pagination: {
      page,
      limit: pagination.limit,
      total,
      totalPages: Math.max(Math.ceil(total / pagination.limit), 1),
    },
  };
}

export async function getTask(userId, id) {
  if (!Number.isInteger(Number(id))) throw new AppError('Invalid task id.', 400);
  const task = await taskModel.findByIdForUser(Number(id), userId);
  // 404 (not 403) so another user's task ids are not confirmed.
  if (!task) throw notFound('Task not found.');
  return task;
}

export async function createTask(userId, body) {
  const values = validateCreate(body);
  const task = await taskModel.create(userId, values);
  await activityModel.log({
    userId,
    taskId: task.id,
    action: 'created',
    taskTitle: task.title,
  });
  emitToUser(userId, 'task:changed', { type: 'created', taskId: task.id });
  return task;
}

export async function updateTask(userId, id, body) {
  const existing = await getTask(userId, id);
  const values = validateUpdate(body);

  if (values.status && values.status !== existing.status) {
    values.completedAt =
      values.status === 'completed' ? toMysqlDate(new Date().toISOString()) : null;
  }

  const task = await taskModel.update(existing.id, userId, values);

  if (values.status && values.status !== existing.status) {
    await activityModel.log({
      userId,
      taskId: task.id,
      action: values.status === 'completed' ? 'completed' : 'status_changed',
      taskTitle: task.title,
    });
  } else {
    await activityModel.log({
      userId,
      taskId: task.id,
      action: 'updated',
      taskTitle: task.title,
    });
  }

  emitToUser(userId, 'task:changed', { type: 'updated', taskId: task.id });
  return task;
}

export async function deleteTask(userId, id) {
  const existing = await getTask(userId, id);
  const removed = await taskModel.remove(existing.id, userId);
  if (!removed) throw notFound('Task not found.');

  await activityModel.log({
    userId,
    taskId: null,
    action: 'deleted',
    taskTitle: existing.title,
  });
  emitToUser(userId, 'task:changed', { type: 'deleted', taskId: existing.id });
  return existing;
}
