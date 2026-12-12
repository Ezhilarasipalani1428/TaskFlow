import * as userModel from '../models/userModel.js';
import { ValidationError, isEmail, text } from '../utils/validation.js';
import { conflict } from '../utils/AppError.js';

export const getProfile = async (userId) =>
  userModel.toPublicUser(await userModel.findById(userId));

export async function updateProfile(userId, body) {
  const errors = {};
  const values = {};

  if (body.name !== undefined) {
    const name = text(body.name);
    if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
    else if (name.length > 120) errors.name = 'Name must be 120 characters or fewer.';
    else values.name = name;
  }

  if (body.email !== undefined) {
    const email = text(body.email).toLowerCase();
    if (!isEmail(email)) errors.email = 'Enter a valid email address.';
    else if (await userModel.emailTakenByOther(email, userId)) {
      errors.email = 'That email address is already in use.';
    } else values.email = email;
  }

  if (body.theme !== undefined) {
    if (!['light', 'dark'].includes(body.theme)) errors.theme = 'Choose a valid theme.';
    else values.theme = body.theme;
  }

  if (body.notifications !== undefined) {
    const prefs = body.notifications;
    if (typeof prefs !== 'object' || prefs === null || Array.isArray(prefs)) {
      errors.notifications = 'Notification preferences must be an object.';
    } else {
      if (prefs.email !== undefined) values.notify_email = prefs.email ? 1 : 0;
      if (prefs.dueReminders !== undefined) values.notify_due = prefs.dueReminders ? 1 : 0;
      if (prefs.weeklySummary !== undefined) values.notify_weekly = prefs.weeklySummary ? 1 : 0;
    }
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  if (Object.keys(values).length === 0) return getProfile(userId);

  await userModel.update(userId, values);
  return getProfile(userId);
}

export { conflict };
