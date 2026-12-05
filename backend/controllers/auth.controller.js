import * as authService from "../services/auth.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const ipAddress = getIp(req);
  const userAgent = req.headers["user-agent"];

  const result = await authService.loginUser({ email, password, ipAddress, userAgent });

  await logAudit({
    userId: result.user.id,
    action: "user.login",
    entityType: "User",
    entityId: result.user.id,
    description: `User '${email}' logged in successfully.`,
    ipAddress,
    userAgent,
  });

  res.status(200).json(
    new ApiResponse(200, result, "Login successful.")
  );
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  await authService.logoutUser(refreshToken);

  await logAudit({
    userId: req.user?.id,
    action: "user.logout",
    entityType: "User",
    entityId: req.user?.id,
    description: `User logged out.`,
    ipAddress: getIp(req),
    userAgent: req.headers["user-agent"],
  });

  res.status(200).json(
    new ApiResponse(200, null, "Logged out successfully.")
  );
});

/**
 * POST /api/auth/logout-all
 * Revoke all sessions for the authenticated user.
 */
export const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAllDevices(req.user.id);

  await logAudit({
    userId: req.user.id,
    action: "user.logout_all",
    entityType: "User",
    entityId: req.user.id,
    description: "User logged out from all devices.",
    ipAddress: getIp(req),
    userAgent: req.headers["user-agent"],
  });

  res.status(200).json(
    new ApiResponse(200, null, "Logged out from all devices.")
  );
});

/**
 * POST /api/auth/refresh
 */
export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json(
      new ApiResponse(400, null, "Refresh token is required.")
    );
  }

  const tokens = await authService.refreshTokens({
    refreshToken,
    ipAddress: getIp(req),
    userAgent: req.headers["user-agent"],
  });

  res.status(200).json(
    new ApiResponse(200, tokens, "Tokens refreshed successfully.")
  );
});

/**
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const result = await authService.forgotPassword(email);

  await logAudit({
    action: "user.forgot_password",
    entityType: "User",
    description: `Password reset requested for '${email}'.`,
    ipAddress: getIp(req),
    userAgent: req.headers["user-agent"],
    status: "warning",
  });

  res.status(200).json(
    new ApiResponse(200, result, result.message)
  );
});

/**
 * POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password, confirmPassword } = req.body;

  const result = await authService.resetPassword({ token, newPassword: password });

  await logAudit({
    action: "user.reset_password",
    description: "Password reset completed.",
    ipAddress: getIp(req),
    userAgent: req.headers["user-agent"],
  });

  res.status(200).json(
    new ApiResponse(200, result, result.message)
  );
});

/**
 * POST /api/auth/change-password
 * Requires authentication.
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const result = await authService.changePassword({
    userId: req.user.id,
    currentPassword,
    newPassword,
  });

  await logAudit({
    userId: req.user.id,
    action: "user.change_password",
    entityType: "User",
    entityId: req.user.id,
    description: "User changed their password.",
    ipAddress: getIp(req),
    userAgent: req.headers["user-agent"],
  });

  res.status(200).json(
    new ApiResponse(200, result, result.message)
  );
});

/**
 * GET /api/auth/me
 * Returns the authenticated user's full profile.
 */
export const getMe = asyncHandler(async (req, res) => {
  const profile = await authService.getMyProfile(req.user.id);

  res.status(200).json(
    new ApiResponse(200, { user: profile }, "Profile retrieved successfully.")
  );
});
