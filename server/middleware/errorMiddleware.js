const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error.";

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid identifier format for field "${err.path}".`;
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    message = messages.length > 0 ? messages.join(" ") : "Validation failed.";
  }

  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || {});
    message =
      duplicateFields.length > 0
        ? `Duplicate value for: ${duplicateFields.join(", ")}.`
        : "A record with these details already exists.";
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message =
      err.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid authentication token.";
  }

  const response = { message };

  if (process.env.NODE_ENV !== "production" && statusCode === 500) {
    response.error = err.message;
  }

  res.status(statusCode).json(response);
};

module.exports = {
  notFound,
  errorHandler,
};
