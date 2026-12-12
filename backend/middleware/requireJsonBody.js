/** Reject requests whose body is not an object (guards against bad clients). */
export function requireJsonBody(req, res, next) {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'A JSON body is required.' });
    }
  }
  return next();
}
