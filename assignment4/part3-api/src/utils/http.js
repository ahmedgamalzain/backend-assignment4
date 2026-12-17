// Small helpers shared by every route file.

// Builds an error that the error handler turns into a JSON response with this status.
function httpError(status, message, details) {
  const error = new Error(message);
  error.status = status;
  if (details !== undefined) error.details = details;
  return error;
}

// Wraps an async route handler so a rejected promise reaches the error handler
// instead of hanging the request.
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// Reads a positive whole number from a URL parameter.
function parseId(value, label = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, `${label} must be a positive whole number.`);
  }
  return id;
}

module.exports = { httpError, asyncHandler, parseId };
