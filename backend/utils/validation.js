/** Small, dependency free validation helpers used by the controllers. */

export class ValidationError extends Error {
  constructor(errors) {
    super('Please check the highlighted fields.');
    this.name = 'ValidationError';
    this.errors = errors;
    this.statusCode = 422;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function assertValid(errors) {
  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
}

export function isEmail(value) {
  return typeof value === 'string' && EMAIL_RE.test(value.trim());
}

export function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function isDate(value) {
  if (typeof value !== 'string' || value.length === 0) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}

/** Convert an ISO string / datetime-local value into a MySQL DATETIME string. */
export function toMysqlDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export const PRIORITIES = ['low', 'medium', 'high'];
export const STATUSES = ['todo', 'in_progress', 'completed'];
export const CATEGORIES = ['personal', 'work', 'study', 'other'];
export const SORTS = ['newest', 'oldest', 'deadline'];
