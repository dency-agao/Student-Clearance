import * as adminService from "../services/admin.service.js";
import * as reportService from "../services/report.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  const report = await reportService.getInstitutionReport({});
  res.status(200).json(new ApiResponse(200, { ...stats, report }, "Admin dashboard data retrieved."));
});

export const getUsers = asyncHandler(async (req, res) => {
  const result = await adminService.getUsers(req.query);
  res.status(200).json(new ApiResponse(200, result, "Users retrieved."));
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  res.status(200).json(new ApiResponse(200, { user }, "User retrieved."));
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await adminService.createUser(req.body);
  await logAudit({ userId: req.user.id, action: "admin.user.create", entityType: "User", entityId: user.id, description: `Created user: ${user.email}`, ipAddress: getIp(req) });
  res.status(201).json(new ApiResponse(201, { user }, "User created."));
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.updateUser(req.params.id, req.body);
  await logAudit({ userId: req.user.id, action: "admin.user.update", entityType: "User", entityId: req.params.id, description: `Updated user: ${user.email}`, ipAddress: getIp(req) });
  res.status(200).json(new ApiResponse(200, { user }, "User updated."));
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const result = await adminService.getAuditLogs(req.query);
  res.status(200).json(new ApiResponse(200, result, "Audit logs retrieved."));
});

export const assignOfficer = asyncHandler(async (req, res) => {
  const assignment = await adminService.assignOfficerToDepartment(req.body);
  await logAudit({ userId: req.user.id, action: "admin.officer.assign", description: `Assigned officer ${req.body.userId} to dept ${req.body.departmentId}`, ipAddress: getIp(req) });
  res.status(200).json(new ApiResponse(200, { assignment }, "Officer assigned."));
});

export const removeOfficer = asyncHandler(async (req, res) => {
  await adminService.removeOfficerFromDepartment(req.params.assignmentId);
  res.status(200).json(new ApiResponse(200, null, "Officer removed from department."));
});

export const getAcademicYears = asyncHandler(async (req, res) => {
  const years = await adminService.getAcademicYears();
  res.status(200).json(new ApiResponse(200, { years }, "Academic years retrieved."));
});

export const setCurrentAcademicYear = asyncHandler(async (req, res) => {
  const year = await adminService.setCurrentAcademicYear(req.params.yearId);
  await logAudit({ userId: req.user.id, action: "admin.academic_year.set_current", entityId: req.params.yearId, description: `Set academic year ${year.name} as current`, ipAddress: getIp(req) });
  res.status(200).json(new ApiResponse(200, { year }, "Academic year updated."));
});
