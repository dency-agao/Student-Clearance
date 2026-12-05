import * as clearanceService from "../services/clearance.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

/**
 * GET /api/clearance/progress
 */
export const getProgress = asyncHandler(async (req, res) => {
  const data = await clearanceService.getStudentDashboard(req.user.id);
  res.status(200).json(new ApiResponse(200, {
    completionPercentage: data.application?.completionPercentage ?? 0,
    summary: data.summary,
    student: data.student,
    academicYear: data.academicYear,
    application: data.application,
  }, "Clearance progress retrieved."));
});

/**
 * GET /api/clearance/my-applications
 */
export const getMyApplications = asyncHandler(async (req, res) => {
  const result = await clearanceService.getStudentRequests(req.user.id);
  res.status(200).json(new ApiResponse(200, result, "Applications retrieved."));
});

/**
 * POST /api/clearance/submit
 * Submit a clearance request to a department.
 */
export const submitClearance = asyncHandler(async (req, res) => {
  const { departmentId, studentNote } = req.body;

  const request = await clearanceService.submitClearanceRequest({
    userId: req.user.id,
    departmentId,
    studentNote,
  });

  await logAudit({
    userId: req.user.id,
    action: "clearance.submit",
    entityType: "ClearanceRequest",
    entityId: request.id,
    description: `Student submitted clearance for department ${departmentId}.`,
    ipAddress: getIp(req),
  });

  res.status(201).json(new ApiResponse(201, { request }, "Clearance request submitted successfully."));
});

/**
 * GET /api/clearance/requests/:id
 */
export const getRequestDetail = asyncHandler(async (req, res) => {
  const request = await clearanceService.getClearanceRequestDetail(
    req.params.id,
    req.user.id,
    req.user.role
  );
  res.status(200).json(new ApiResponse(200, { request }, "Clearance request retrieved."));
});
