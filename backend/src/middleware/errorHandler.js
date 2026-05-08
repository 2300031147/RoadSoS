/**
 * Global error handler middleware.
 * Catches all errors thrown in route handlers.
 */
function errorHandler(err, req, res, _next) {
  console.error('❌ Error:', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Prisma known request errors
  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'A record with this value already exists.',
      field: err.meta?.target,
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Record not found.',
    });
  }

  // Validation errors from express-validator
  if (err.type === 'validation') {
    return res.status(400).json({
      error: 'Validation failed.',
      details: err.errors,
    });
  }

  // Default
  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';
  
  res.status(statusCode).json({
    error: (statusCode === 500 && isProd) ? 'Internal server error.' : (err.message || 'Internal server error.'),
  });
}

module.exports = errorHandler;
