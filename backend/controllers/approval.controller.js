import * as approvalService from "../services/approval.service.js";
import { Student } from "../models/index.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

/**
 * GET /api/approvals/pending
 */
export const getPendingRequests = asyncHandler(async (req, res) => {
  const result = await approvalService.getDepartmentRequests(req.user.id, {
    ...req.query,
    status: req.query.status || undefined,
  });
  res.status(200).json(new ApiResponse(200, result, "Requests retrieved."));
});

/**
 * GET /api/approvals/:id
 */
export const getRequestDetail = asyncHandler(async (req, res) => {
  const request = await approvalService.getRequestForReview(req.params.id, req.user.id);
  res.status(200).json(new ApiResponse(200, { request }, "Request detail retrieved."));
});

/**
 * PATCH /api/approvals/:id/review
 * Mark a request as "under review".
 */
export const markUnderReview = asyncHandler(async (req, res) => {
  const request = await approvalService.markUnderReview({
    requestId: req.params.id,
    officerUserId: req.user.id,
  });
  res.status(200).json(new ApiResponse(200, { request }, "Request marked as under review."));
});

/**
 * POST /api/approvals/:id/approve
 */
export const approveRequest = asyncHandler(async (req, res) => {
  const { remarks } = req.body;

  const request = await approvalService.approveRequest({
    requestId: req.params.id,
    officerUserId: req.user.id,
    remarks,
  });

  // Get student's userId for notification
  const student = await Student.findByPk(request.studentId);

  await approvalService.postDecisionActions({
    request,
    action: "approved",
    studentUserId: student?.userId,
    departmentName: request.department?.name || "the department",
  });

  await logAudit({
    userId: req.user.id,
    action: "clearance.approve",
    entityType: "ClearanceRequest",
    entityId: request.id,
    description: `Approved clearance request ${request.id}.`,
    ipAddress: getIp(req),
  });

  res.status(200).json(new ApiResponse(200, { request }, "Clearance request approved."));
});

/**
 * POST /api/approvals/:id/reject
 */
export const rejectRequest = asyncHandler(async (req, res) => {
  const { remarks } = req.body;

  const request = await approvalService.rejectRequest({
    requestId: req.params.id,
    officerUserId: req.user.id,
    remarks,
  });

  const student = await Student.findByPk(request.studentId);

  await approvalService.postDecisionActions({
    request,
    action: "rejected",
    studentUserId: student?.userId,
    departmentName: request.department?.name || "the department",
  });

  await logAudit({
    userId: req.user.id,
    action: "clearance.reject",
    entityType: "ClearanceRequest",
    entityId: request.id,
    description: `Rejected clearance request ${request.id}. Reason: ${remarks}`,
    ipAddress: getIp(req),
  });

  res.status(200).json(new ApiResponse(200, { request }, "Clearance request rejected."));
});

/**
 * POST /api/approvals/:id/request-information
 */
export const requestInformation = asyncHandler(async (req, res) => {
  const { remarks } = req.body;

  const request = await approvalService.requestMoreInfo({
    requestId: req.params.id,
    officerUserId: req.user.id,
    remarks,
  });

  const student = await Student.findByPk(request.studentId);

  await approvalService.postDecisionActions({
    request,
    action: "more_info_required",
    studentUserId: student?.userId,
    departmentName: request.department?.name || "the department",
  });

  await logAudit({
    userId: req.user.id,
    action: "clearance.request_info",
    entityType: "ClearanceRequest",
    entityId: request.id,
    description: `Requested more information for clearance request ${request.id}.`,
    ipAddress: getIp(req),
  });

  res.status(200).json(new ApiResponse(200, { request }, "Additional information requested."));
});
