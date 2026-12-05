import ApiError from "../utils/ApiError.js";
import env from "../config/environment.js";

/**
 * Centralized Express error-handling middleware.
 * Must be registered after all routes.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "An unexpected error occurred.";
  let errors = err.errors || [];

  // Sequelize validation errors
  if (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError") {
    statusCode = 422;
    message = "Validation failed.";
    errors = err.errors?.map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Sequelize foreign key constraint
  if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "Related record not found or cannot be deleted due to existing references.";
  }

  // JWT errors (should be caught in authenticate, but safety net)
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token has expired.";
  }

  // Multer file upload errors
  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 413;
    message = `File too large. Maximum allowed size is ${process.env.MAX_FILE_SIZE_MB || 5}MB.`;
  }

  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    statusCode = 400;
    message = "Unexpected file field in upload.";
  }

  const response = {
    success: false,
    statusCode,
    message,
    ...(errors.length > 0 && { errors }),
    ...(env.nodeEnv === "development" && { stack: err.stack }),
  };

  // Avoid logging 4xx errors as errors — they are client mistakes
  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(statusCode).json(response);
};

export default errorHandler;
