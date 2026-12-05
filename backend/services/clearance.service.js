import { Op } from "sequelize";
import { sequelize, Student, Department, ClearanceApplication, ClearanceRequest, ClearanceApproval, ClearanceRequirement, AcademicYear, User, Notification } from "../models/index.js";
import ApiError from "../utils/ApiError.js";

/**
 * Get or create the active clearance application for a student.
 */
export const getOrCreateApplication = async (studentId) => {
  const academicYear = await AcademicYear.findOne({ where: { isCurrent: true } });
  if (!academicYear) throw new ApiError(400, "No active academic year configured.");

  let application = await ClearanceApplication.findOne({
    where: { studentId, academicYearId: academicYear.id },
  });

  if (!application) {
    application = await ClearanceApplication.create({
      studentId,
      academicYearId: academicYear.id,
      status: "draft",
      completionPercentage: 0,
    });
  }

  return application;
};

/**
 * Get all departments with their clearance status for a student.
 */
export const getStudentDashboard = async (userId) => {
  const student = await Student.findOne({
    where: { userId },
    include: [{ model: User, as: "user", attributes: ["firstName", "lastName", "email"] }],
  });
  if (!student) throw new ApiError(404, "Student profile not found.");

  const academicYear = await AcademicYear.findOne({ where: { isCurrent: true } });

  const departments = await Department.findAll({
    where: { isActive: true },
    order: [["sortOrder", "ASC"]],
    include: [
      {
        model: ClearanceRequirement,
        as: "requirements",
        where: { isActive: true },
        required: false,
      },
    ],
  });

  let application = null;
  let requests = [];

  if (academicYear) {
    application = await ClearanceApplication.findOne({
      where: { studentId: student.id, academicYearId: academicYear.id },
    });

    if (application) {
      requests = await ClearanceRequest.findAll({
        where: { applicationId: application.id },
      });
    }
  }

  // Map department status from requests
  const requestMap = {};
  requests.forEach((r) => { requestMap[r.departmentId] = r; });

  const departmentStatuses = departments.map((dept) => {
    const req = requestMap[dept.id];
    return {
      department: {
        id: dept.id,
        name: dept.name,
        code: dept.code,
        description: dept.description,
        icon: dept.icon,
        isMandatory: dept.isMandatory,
        sortOrder: dept.sortOrder,
        clearanceInstructions: dept.clearanceInstructions,
        requirementsCount: dept.requirements?.length || 0,
      },
      clearanceRequest: req
        ? {
            id: req.id,
            status: req.status,
            submittedAt: req.submittedAt,
            approvedAt: req.approvedAt,
            rejectedAt: req.rejectedAt,
            officerRemarks: req.officerRemarks,
            submissionCount: req.submissionCount,
          }
        : null,
      status: req ? req.status : "not_started",
    };
  });

  return {
    student: {
      id: student.id,
      registrationNumber: student.registrationNumber,
      course: student.course,
      faculty: student.faculty,
      academicDepartment: student.academicDepartment,
      yearOfStudy: student.yearOfStudy,
      clearanceStatus: student.clearanceStatus,
      clearancePercentage: parseFloat(student.clearancePercentage),
      user: student.user,
    },
    academicYear: academicYear || null,
    application: application
      ? {
          id: application.id,
          status: application.status,
          completionPercentage: parseFloat(application.completionPercentage),
          submittedAt: application.submittedAt,
          finalizedAt: application.finalizedAt,
        }
      : null,
    departments: departmentStatuses,
    summary: {
      total: departments.length,
      mandatory: departments.filter((d) => d.isMandatory).length,
      approved: requests.filter((r) => r.status === "approved").length,
      pending: requests.filter((r) => ["submitted", "under_review"].includes(r.status)).length,
      rejected: requests.filter((r) => r.status === "rejected").length,
      moreInfoRequired: requests.filter((r) => r.status === "more_info_required").length,
      notStarted: departments.length - requests.length,
    },
  };
};

/**
 * Submit a clearance request to a department.
 */
export const submitClearanceRequest = async ({ userId, departmentId, studentNote }) => {
  const student = await Student.findOne({ where: { userId } });
  if (!student) throw new ApiError(404, "Student profile not found.");

  const department = await Department.findOne({ where: { id: departmentId, isActive: true } });
  if (!department) throw new ApiError(404, "Department not found or inactive.");

  const application = await getOrCreateApplication(student.id);

  // Check for existing request
  let request = await ClearanceRequest.findOne({
    where: { applicationId: application.id, departmentId },
  });

  if (request) {
    // Allow resubmission only if rejected or more_info_required
    if (!["rejected", "more_info_required", "not_started", "draft"].includes(request.status)) {
      throw new ApiError(
        409,
        `Clearance request for ${department.name} is already ${request.status.replace(/_/g, " ")}.`
      );
    }

    await request.update({
      status: "submitted",
      studentNote,
      submittedAt: new Date(),
      reviewedAt: null,
      approvedAt: null,
      rejectedAt: null,
      officerRemarks: null,
      submissionCount: request.submissionCount + 1,
    });
  } else {
    request = await ClearanceRequest.create({
      applicationId: application.id,
      studentId: student.id,
      departmentId,
      status: "submitted",
      studentNote,
      submittedAt: new Date(),
      submissionCount: 1,
    });
  }

  // Update application status
  if (application.status === "draft") {
    await application.update({ status: "in_progress", submittedAt: new Date() });
  }

  // Log the submission in approval history
  await ClearanceApproval.create({
    clearanceRequestId: request.id,
    officerId: userId,
    action: request.submissionCount > 1 ? "resubmitted" : "submitted",
    remarks: studentNote || null,
    actionDate: new Date(),
    submissionSnapshot: request.submissionCount,
  });

  return request;
};

/**
 * Get a single clearance request with full details.
 */
export const getClearanceRequestDetail = async (requestId, userId, role) => {
  const request = await ClearanceRequest.findByPk(requestId, {
    include: [
      { model: Department, as: "department" },
      { model: ClearanceApproval, as: "approvals", include: [{ model: User, as: "officer", attributes: ["id", "firstName", "lastName", "role"] }], order: [["actionDate", "ASC"]] },
      { model: Student, as: "student", include: [{ model: User, as: "user", attributes: ["id", "firstName", "lastName", "email"] }] },
    ],
  });

  if (!request) throw new ApiError(404, "Clearance request not found.");

  // Students can only see their own requests
  if (role === "student") {
    const student = await Student.findOne({ where: { userId } });
    if (!student || request.studentId !== student.id) {
      throw new ApiError(403, "You do not have access to this clearance request.");
    }
  }

  return request;
};

/**
 * Get all clearance requests for a student.
 */
export const getStudentRequests = async (userId) => {
  const student = await Student.findOne({ where: { userId } });
  if (!student) throw new ApiError(404, "Student profile not found.");

  const academicYear = await AcademicYear.findOne({ where: { isCurrent: true } });

  let application = null;
  if (academicYear) {
    application = await ClearanceApplication.findOne({
      where: { studentId: student.id, academicYearId: academicYear.id },
    });
  }

  if (!application) return { requests: [], application: null };

  const requests = await ClearanceRequest.findAll({
    where: { applicationId: application.id },
    include: [
      { model: Department, as: "department", attributes: ["id", "name", "code", "icon", "isMandatory"] },
    ],
    order: [["updatedAt", "DESC"]],
  });

  return { requests, application };
};

/**
 * Recalculate and update the clearance completion percentage.
 * Called after every approval or rejection.
 */
export const recalculateClearancePercentage = async (applicationId) => {
  const application = await ClearanceApplication.findByPk(applicationId, {
    include: [{ model: Student, as: "student" }],
  });
  if (!application) return;

  // Count mandatory departments
  const mandatoryDepts = await Department.count({ where: { isMandatory: true, isActive: true } });
  if (mandatoryDepts === 0) return;

  // Count approved mandatory departments for this application
  const approvedCount = await ClearanceRequest.count({
    where: {
      applicationId,
      status: "approved",
    },
    include: [
      {
        model: Department,
        as: "department",
        where: { isMandatory: true, isActive: true },
        required: true,
      },
    ],
  });

  const percentage = (approvedCount / mandatoryDepts) * 100;
  const rounded = Math.round(percentage * 100) / 100; // 2 decimal places

  const isComplete = approvedCount >= mandatoryDepts;
  const newStatus = isComplete ? "completed" : application.status === "finalized" ? "finalized" : "in_progress";

  await application.update({
    completionPercentage: rounded,
    status: newStatus,
    ...(isComplete && !application.completedAt ? { completedAt: new Date() } : {}),
  });

  // Update student record
  await application.student.update({
    clearancePercentage: rounded,
    clearanceStatus: isComplete ? "completed" : "in_progress",
  });

  return { percentage: rounded, approvedCount, mandatoryDepts, isComplete };
};
