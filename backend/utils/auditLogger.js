import { AuditLog } from "../models/index.js";

/**
 * Write an entry to the audit log.
 * Does not throw — audit failures should never block the main request.
 *
 * @param {object} options
 * @param {string|null}  options.userId        - ID of the acting user (null for anonymous)
 * @param {string}       options.action        - Dot-separated action key e.g. "user.login"
 * @param {string|null}  [options.entityType]  - e.g. "ClearanceRequest"
 * @param {string|null}  [options.entityId]    - ID of the affected entity
 * @param {string|null}  [options.description] - Human-readable description
 * @param {string|null}  [options.ipAddress]   - Request IP
 * @param {string|null}  [options.userAgent]   - Request user-agent header
 * @param {object|null}  [options.metadata]    - Any extra JSON data
 * @param {"success"|"failure"|"warning"} [options.status]
 */
export const logAudit = async ({
  userId = null,
  action,
  entityType = null,
  entityId = null,
  description = null,
  ipAddress = null,
  userAgent = null,
  metadata = null,
  status = "success",
}) => {
  try {
    await AuditLog.create({
      userId,
      action,
      entityType,
      entityId: entityId ? String(entityId) : null,
      description,
      ipAddress,
      userAgent,
      metadata,
      status,
    });
  } catch (err) {
    // Log to console but do not propagate
    console.error("[AuditLog] Failed to write audit entry:", err.message);
  }
};

/**
 * Extract IP address from an Express request object.
 */
export const getIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || null;
