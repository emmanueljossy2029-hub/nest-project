/**
 * Centralized error-handling middleware.
 * Maps Mongoose validation, cast, and duplicate-key errors to safe HTTP responses.
 */
const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let errors = err.errors && !Array.isArray(err.errors) ? err.errors : undefined;

  // Mongoose duplicate-key error (e.g. unique studentId or email)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    errors = {};

    if (duplicateFields.includes('studentId')) {
      errors.studentId = 'A student with this Student ID already exists.';
      message = 'A student with this Student ID already exists.';
    }
    if (duplicateFields.includes('email')) {
      errors.email = 'A student with this email address already exists.';
      message = duplicateFields.includes('studentId')
        ? 'Student ID and email address already exist.'
        : 'A student with this email address already exists.';
    }
    if (Object.keys(errors).length === 0) {
      message = 'Duplicate value violates a unique constraint.';
    }
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Please fix the highlighted validation errors.';
    errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
  }

  // Mongoose ObjectId or type cast error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'} provided.`;
  }

  // Malformed JSON request body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  }

  const responsePayload = {
    success: false,
    message,
  };

  if (errors && Object.keys(errors).length > 0) {
    responsePayload.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    responsePayload.detail = err.message;
  }

  res.status(statusCode).json(responsePayload);
};

module.exports = errorMiddleware;
