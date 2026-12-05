import rateLimit from "express-rate-limit";
import env from "../config/environment.js";

const isDev = env.nodeEnv === "development";

/**
 * General API rate limiter — applied to all /api routes.
 *
 * Production : respects RATE_LIMIT_WINDOW_MS / RATE_LIMIT_MAX from .env
 * Development: 1 000 requests per minute — effectively disabled
 */
export const generalLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000          : env.rateLimit.windowMs,
  max:      isDev ? 1000               : env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many requests. Please try again later.",
  },
  // Never limit the health-check endpoint
  skip: (req) => req.path === "/api/health",
});

/**
 * Auth limiter — guards login / token-refresh endpoints.
 *
 * Production : 10 attempts per 15 minutes per IP
 * Development: 500 attempts per minute (not a real limit)
 */
export const authLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000     : 15 * 60 * 1000,
  max:      isDev ? 500           : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

/**
 * Password reset limiter — guards /forgot-password and /reset-password.
 *
 * Production : 5 per hour per IP
 * Development: 100 per minute
 */
export const passwordResetLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000 : 60 * 60 * 1000,
  max:      isDev ? 100       : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many password reset requests. Please try again after an hour.",
  },
});
