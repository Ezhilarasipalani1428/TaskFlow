import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/** 404 for unknown routes. */
export function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/** One central place that turns errors into JSON responses. */
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong.';
  let details = err.details ?? null;

  if (err.name === 'ValidationError') {
    status = 422;
    details = err.errors;
  }
  if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'That email address is already registered.';
  }
  if (err.code === 'ER_DATA_TOO_LONG') {
    status = 422;
    message = 'One of the values is too long.';
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    status = 503;
    message = 'The database is not reachable. Please try again later.';
  }

  if (status >= 500) {
    console.error('[error]', err);
    if (env.nodeEnv === 'production') message = 'Something went wrong on our side.';
  }

  res.status(status).json({
    success: false,
    message,
    ...(details ? { errors: details } : {}),
  });
}
