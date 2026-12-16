const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  if (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError") {
    return res.status(err.name === "SequelizeUniqueConstraintError" ? 409 : 400).json({
      success: false,
      message: err.errors?.[0]?.message || "Validation failed."
    });
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error."
  });
};

module.exports = { notFound, errorHandler };
