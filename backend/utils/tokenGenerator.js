import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import env from "../config/environment.js";

/**
 * Generate a signed JWT access token.
 */
export const generateAccessToken = (payload) => {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
    issuer: "clearcampus",
    audience: "clearcampus-client",
  });
};

/**
 * Generate a signed JWT refresh token.
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
    issuer: "clearcampus",
    audience: "clearcampus-client",
  });
};

/**
 * Verify an access token and return the decoded payload.
 * Throws if invalid or expired.
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.jwt.accessSecret, {
    issuer: "clearcampus",
    audience: "clearcampus-client",
  });
};

/**
 * Verify a refresh token and return the decoded payload.
 */
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.jwt.refreshSecret, {
    issuer: "clearcampus",
    audience: "clearcampus-client",
  });
};

/**
 * Generate a password reset token (short-lived JWT).
 */
export const generatePasswordResetToken = (userId) => {
  return jwt.sign({ userId, purpose: "password_reset" }, env.jwt.resetSecret, {
    expiresIn: env.jwt.resetExpiresIn,
  });
};

/**
 * Verify a password reset token.
 */
export const verifyPasswordResetToken = (token) => {
  return jwt.verify(token, env.jwt.resetSecret);
};

/**
 * Generate a unique verification code for certificates.
 * Format: CC-YYYYMMDD-XXXXXXXX
 */
export const generateVerificationCode = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = uuidv4().replace(/-/g, "").toUpperCase().slice(0, 8);
  return `CC-${date}-${random}`;
};

/**
 * Generate a certificate number.
 * Format: CERT/YYYY/NNNNNN
 */
export const generateCertificateNumber = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `CERT/${year}/${random}`;
};
