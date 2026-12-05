import { getPermissionsForRole } from "../config/roles.js";
import ApiError from "../utils/ApiError.js";

/**
 * Authorization middleware factory.
 * Usage:  router.post("/submit", authenticate, hasPermission("clearance:submit"), handler)
 *
 * @param {string} requiredPermission - The permission string to check.
 */
const hasPermission = (requiredPermission) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required."));
  }

  const { role } = req.user;
  const permissions = getPermissionsForRole(role);

  if (!permissions || permissions.length === 0) {
    return next(new ApiError(403, `Role '${role}' has no permissions configured.`));
  }

  // Wildcard — admin has all permissions
  if (permissions.includes("*")) {
    return next();
  }

  if (!permissions.includes(requiredPermission)) {
    return next(
      new ApiError(
        403,
        `You do not have permission to perform this action. Required: '${requiredPermission}'.`
      )
    );
  }

  next();
};

export default hasPermission;
