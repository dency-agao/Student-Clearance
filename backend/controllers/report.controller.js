import * as reportService from "../services/report.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getInstitutionReport = asyncHandler(async (req, res) => {
  const data = await reportService.getInstitutionReport(req.query);
  res.status(200).json(new ApiResponse(200, data, "Institution report retrieved."));
});

export const getDepartmentReport = asyncHandler(async (req, res) => {
  const data = await reportService.getDepartmentReport(req.user.id);
  res.status(200).json(new ApiResponse(200, data, "Department report retrieved."));
});

export const getCompletedStudents = asyncHandler(async (req, res) => {
  const data = await reportService.getCompletedStudents(req.query);
  res.status(200).json(new ApiResponse(200, data, "Completed students retrieved."));
});

export const getPendingStudents = asyncHandler(async (req, res) => {
  const data = await reportService.getPendingStudents(req.query);
  res.status(200).json(new ApiResponse(200, data, "Pending students retrieved."));
});
