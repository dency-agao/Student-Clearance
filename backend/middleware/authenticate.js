import { verifyAccessToken } from "../utils/tokenGenerator.js";
import { User } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Verifies the JWT access token from the Authorization header.
 * Attaches the full user object to req.user on success.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Session expired. Please log in again.");
    }
    throw new ApiError(401, "Invalid authentication token.");
  }

  const user = await User.findByPk(decoded.userId, {
    attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] },
  });

  if (!user) {
    throw new ApiError(401, "User account not found.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Contact the administrator.");
  }

  req.user = user;
  next();
});

export default authenticate;
