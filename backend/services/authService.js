import bcrypt from 'bcryptjs';
import * as userModel from '../models/userModel.js';
import { ValidationError, isEmail, text } from '../utils/validation.js';
import { conflict, unauthorized } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 12;

export function validateRegistration(body) {
  const errors = {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword =
    typeof body.confirmPassword === 'string' ? body.confirmPassword : password;

  if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  if (name.length > 120) errors.name = 'Name must be 120 characters or fewer.';
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (password.length > 72) errors.password = 'Password must be 72 characters or fewer.';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  return { name, email, password };
}

export function validateLogin(body) {
  const errors = {};
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Enter your password.';

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  return { email, password, remember: Boolean(body.remember) };
}

export async function register(body) {
  const { name, email, password } = validateRegistration(body);
  const existing = await userModel.findByEmail(email);
  if (existing) throw conflict('An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.create({ name, email, passwordHash });
  const token = signToken(user.id, false);
  return { user, token };
}

export async function login(body) {
  const { email, password, remember } = validateLogin(body);
  const row = await userModel.findByEmail(email);
  // Compare even when the user is missing to keep timing similar.
  const hash = row?.password_hash ?? '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin';
  const matches = await bcrypt.compare(password, hash);
  if (!row || !matches) throw unauthorized('Email or password is incorrect.');

  const user = userModel.toPublicUser(row);
  const token = signToken(user.id, remember);
  return { user, token };
}

export async function changePassword(userId, body) {
  const errors = {};
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  const confirmPassword =
    typeof body.confirmPassword === 'string' ? body.confirmPassword : newPassword;

  if (!currentPassword) errors.currentPassword = 'Enter your current password.';
  if (newPassword.length < 8) errors.newPassword = 'New password must be at least 8 characters.';
  if (newPassword.length > 72) errors.newPassword = 'New password must be 72 characters or fewer.';
  if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  if (Object.keys(errors).length > 0) throw new ValidationError(errors);

  const hash = await userModel.getPasswordHash(userId);
  const matches = hash ? await bcrypt.compare(currentPassword, hash) : false;
  if (!matches) {
    throw new ValidationError({ currentPassword: 'Your current password is incorrect.' });
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await userModel.updatePassword(userId, newHash);
  return true;
}
