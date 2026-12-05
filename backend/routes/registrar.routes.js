import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import { ClearanceApplication, Student, User, AcademicYear } from "../models/index.js";
import * as reportService from "../services/report.service.js";
import { generateCertificate } from "../services/certificate.service.js";
import { logAudit, getIp } from "../utils/auditLogger.js";
import { parsePagination, buildPaginationMeta } from "../utils/pagination.js";

const router = Router();
router.use(authenticate);
router.use(hasPermission("clearance:read_all"));

// Dashboard stats
router.get("/dashboard", asyncHandler(async (req, res) => {
  const data = await reportService.getInstitutionReport({});
  const completed = await reportService.getCompletedStudents({ limit: 5 });
  const pending = await reportService.getPendingStudents({ limit: 5 });
  res.status(200).json(new ApiResponse(200, { report: data, recentCompleted: completed, recentPending: pending }, "Registrar dashboard."));
}));

// All applications
router.get("/applications", asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query);
  const where = {};
  if (req.query.status) where.status = req.query.status;

  const { count, rows } = await ClearanceApplication.findAndCountAll({
    where,
    include: [
      { model: Student, as: "student", include: [{ model: User, as: "user", attributes: ["firstName", "lastName", "email"] }] },
      { model: AcademicYear, as: "academicYear" },
    ],
    order: [["updatedAt", "DESC"]],
    limit, offset, distinct: true,
  });

  res.status(200).json(new ApiResponse(200, { applications: rows, meta: buildPaginationMeta(count, page, limit) }, "Applications retrieved."));
}));

// Finalize clearance (generates certificate)
router.post("/finalize", hasPermission("clearance:finalize"), asyncHandler(async (req, res) => {
  const { applicationId, remarks } = req.body;
  if (!applicationId) return res.status(400).json(new ApiResponse(400, null, "applicationId is required."));

  if (remarks) {
    await ClearanceApplication.update({ registrarRemarks: remarks }, { where: { id: applicationId } });
  }

  const certificate = await generateCertificate({ applicationId, registrarUserId: req.user.id });

  await logAudit({ userId: req.user.id, action: "clearance.finalize", entityType: "ClearanceApplication", entityId: applicationId, description: `Finalized clearance. Certificate: ${certificate.certificateNumber}`, ipAddress: getIp(req) });

  res.status(200).json(new ApiResponse(200, { certificate }, "Clearance finalized and certificate issued."));
}));

export default router;
