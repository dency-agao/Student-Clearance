import { Op } from "sequelize";
import { User, Student, RefreshToken, DepartmentOfficer, Department } from "../models/index.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
} from "../utils/tokenGenerator.js";
import ApiError from "../utils/ApiError.js";
import env from "../config/environment.js";

/**
 * Authenticate a user with email and password.
 * Returns access token, refresh token, and user data.
 */
export const loginUser = async ({ email, password, ipAddress, userAgent }) => {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Contact the administrator.");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password.");
  }

  // Build token payload
  const tokenPayload = { userId: user.id, role: user.role };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Persist refresh token — retry once on unique collision (extremely rare)
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day
  let savedRefreshToken = refreshToken;
  try {
    await RefreshToken.create({
      userId: user.id,
      token: refreshToken,
      expiresAt,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      // Token collision — regenerate and retry once
      savedRefreshToken = generateRefreshToken({ ...tokenPayload, retry: Date.now() });
      await RefreshToken.create({
        userId: user.id,
        token: savedRefreshToken,
        expiresAt,
        ipAddress,
        userAgent,
      });
    } else {
      throw err;
    }
  }

  // Update last login
  await user.update({ lastLoginAt: new Date() });

  // Build profile data based on role
  let profileData = null;

  if (user.role === "student") {
    profileData = await Student.findOne({ where: { userId: user.id } });
  } else if (["department_officer", "hod"].includes(user.role)) {
    profileData = await DepartmentOfficer.findAll({
      where: { userId: user.id, isActive: true },
      include: [{ model: Department, as: "department", attributes: ["id", "name", "code", "icon"] }],
    });
  }

  return {
    accessToken,
    refreshToken: savedRefreshToken,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      phoneNumber: user.phoneNumber,
      profilePhoto: user.profilePhoto,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      profile: profileData,
    },
  };
};

/**
 * Rotate refresh token — invalidate old one, issue a new pair.
 */
export const refreshTokens = async ({ refreshToken, ipAddress, userAgent }) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token. Please log in again.");
  }

  const storedToken = await RefreshToken.findOne({
    where: { token: refreshToken, isRevoked: false },
  });

  if (!storedToken) {
    throw new ApiError(401, "Refresh token not found or already revoked. Please log in again.");
  }

  if (new Date() > storedToken.expiresAt) {
    await storedToken.update({ isRevoked: true });
    throw new ApiError(401, "Refresh token expired. Please log in again.");
  }

  const user = await User.findByPk(decoded.userId);
  if (!user || !user.isActive) {
    throw new ApiError(401, "User account not found or deactivated.");
  }

  // Revoke old token
  await storedToken.update({ isRevoked: true });

  // Issue new pair
  const tokenPayload = { userId: user.id, role: user.role };
  const newAccessToken = generateAccessToken(tokenPayload);
  const newRefreshToken = generateRefreshToken(tokenPayload);

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    userId: user.id,
    token: newRefreshToken,
    expiresAt,
    ipAddress,
    userAgent,
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Revoke a specific refresh token on logout.
 */
export const logoutUser = async (refreshToken) => {
  if (!refreshToken) return;

  await RefreshToken.update(
    { isRevoked: true },
    { where: { token: refreshToken } }
  );
};

/**
 * Revoke ALL refresh tokens for a user (logout from all devices).
 */
export const logoutAllDevices = async (userId) => {
  await RefreshToken.update(
    { isRevoked: true },
    { where: { userId, isRevoked: false } }
  );
};

/**
 * Generate a password reset token and return it.
 * In production this would be emailed — here we return it in the response
 * so the frontend can display it / simulate the email flow.
 */
export const forgotPassword = async (email) => {
  const user = await User.findOne({ where: { email } });

  // Always return success to prevent user enumeration
  if (!user || !user.isActive) {
    return { message: "If that email is registered, a reset link has been sent." };
  }

  const resetToken = generatePasswordResetToken(user.id);
  const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await user.update({
    passwordResetToken: resetToken,
    passwordResetExpires: resetExpires,
  });

  return {
    message: "If that email is registered, a reset link has been sent.",
    // In dev, expose token so it can be used without an email server
    ...(env.nodeEnv === "development" && { resetToken }),
  };
};

/**
 * Reset password using the token.
 */
export const resetPassword = async ({ token, newPassword }) => {
  let decoded;
  try {
    decoded = verifyPasswordResetToken(token);
  } catch {
    throw new ApiError(400, "Invalid or expired reset token. Please request a new one.");
  }

  if (decoded.purpose !== "password_reset") {
    throw new ApiError(400, "Invalid reset token.");
  }

  const user = await User.findOne({
    where: {
      id: decoded.userId,
      passwordResetToken: token,
      passwordResetExpires: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    throw new ApiError(400, "Reset token is invalid or has expired. Please request a new one.");
  }

  await user.update({
    password: newPassword,          // hook will hash it
    passwordResetToken: null,
    passwordResetExpires: null,
  });

  // Revoke all refresh tokens so the user must log in fresh
  await logoutAllDevices(user.id);

  return { message: "Password reset successfully. Please log in with your new password." };
};

/**
 * Change password for an authenticated user.
 */
export const changePassword = async ({ userId, currentPassword, newPassword }) => {
  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, "User not found.");

  const isCurrentValid = await user.comparePassword(currentPassword);
  if (!isCurrentValid) {
    throw new ApiError(400, "Current password is incorrect.");
  }

  await user.update({ password: newPassword }); // hook hashes it

  // Revoke all other refresh tokens
  await logoutAllDevices(userId);

  return { message: "Password changed successfully. Please log in again." };
};

/**
 * Get the full profile for the authenticated user.
 */
export const getMyProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] },
  });

  if (!user) throw new ApiError(404, "User not found.");

  let profile = null;

  if (user.role === "student") {
    profile = await Student.findOne({ where: { userId } });
  } else if (["department_officer", "hod"].includes(user.role)) {
    profile = await DepartmentOfficer.findAll({
      where: { userId, isActive: true },
      include: [{ model: Department, as: "department", attributes: ["id", "name", "code", "icon"] }],
    });
  }

  return { ...user.toJSON(), profile };
};
