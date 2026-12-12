import { asyncHandler } from '../utils/asyncHandler.js';
import { unauthorized } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';
import * as userModel from '../models/userModel.js';

/** Require a valid bearer token and attach req.user. */
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw unauthorized('Missing or malformed authorization header.');
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw unauthorized('Your session has expired. Please sign in again.');
    }
    throw unauthorized('Invalid session token.');
  }

  const user = await userModel.findById(payload.sub);
  if (!user) throw unauthorized('This account no longer exists.');

  req.user = user;
  req.userId = user.id;
  next();
});

export const requireOwnership = (ownerId, currentUserId) => {
  if (Number(ownerId) !== Number(currentUserId)) {
    // Do not reveal that the record exists.
    throw unauthorized('You do not have access to this resource.');
  }
};
