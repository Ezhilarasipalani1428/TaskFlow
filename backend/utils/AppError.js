/** An error with an HTTP status code that the central handler can trust. */
export class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

export const badRequest = (message, details) => new AppError(message, 400, details);
export const unauthorized = (message = 'Not authenticated') => new AppError(message, 401);
export const forbidden = (message = 'You do not have access to this resource') =>
  new AppError(message, 403);
export const notFound = (message = 'Resource not found') => new AppError(message, 404);
export const conflict = (message) => new AppError(message, 409);
