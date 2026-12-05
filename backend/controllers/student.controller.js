import { Student, User } from "../models/index.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getStudentDashboard } from "../services/clearance.service.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

/**
 * GET /api/students/dashboard
 */
export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getStudentDashboard(req.user.id);
  res.status(200).json(new ApiResponse(200, data, "Dashboard data retrieved."));
});

/**
 * GET /api/students/profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({
    where: { userId: req.user.id },
    include: [{ model: User, as: "user", attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] } }],
  });

  if (!student) throw new ApiError(404, "Student profile not found.");

  res.status(200).json(new ApiResponse(200, { student }, "Profile retrieved."));
});

/**
 * PUT /api/students/profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phoneNumber, address, course, faculty, academicDepartment } = req.body;

  const student = await Student.findOne({ where: { userId: req.user.id } });
  if (!student) throw new ApiError(404, "Student profile not found.");

  // Update user fields
  if (firstName || lastName || phoneNumber) {
    await User.update(
      { firstName, lastName, phoneNumber },
      { where: { id: req.user.id } }
    );
  }

  // Update student fields
  const studentUpdates = {};
  if (address !== undefined) studentUpdates.address = address;
  if (course) studentUpdates.course = course;
  if (faculty !== undefined) studentUpdates.faculty = faculty;
  if (academicDepartment !== undefined) studentUpdates.academicDepartment = academicDepartment;

  if (Object.keys(studentUpdates).length > 0) {
    await student.update(studentUpdates);
  }

  await logAudit({
    userId: req.user.id,
    action: "student.profile_update",
    entityType: "Student",
    entityId: student.id,
    description: "Student updated their profile.",
    ipAddress: getIp(req),
  });

  const updated = await Student.findOne({
    where: { userId: req.user.id },
    include: [{ model: User, as: "user", attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] } }],
  });

  res.status(200).json(new ApiResponse(200, { student: updated }, "Profile updated successfully."));
});
