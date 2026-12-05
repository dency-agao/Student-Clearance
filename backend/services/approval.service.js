import { sequelize, ClearanceRequest, ClearanceApproval, Department, DepartmentOfficer, Student, User, Notification, ClearanceApplication } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import { recalculateClearancePercentage } from "./clearance.service.js";
import { parsePagination, buildPaginationMeta } from "../utils/pagination.js";

/**
 * Verify that the requesting officer belongs to the department of the request.
 */
const verifyOfficerDepartment = async (officerUserId, departmentId) => {
  const assignment = await DepartmentOfficer.findOne({
    where: { userId: officerUserId, departmentId, isActive: true },
  });
  if (!assignment) {
    throw new ApiError(403, "You are not assigned to the department of this clearance request.");
  }
  return assignment;
};

/**
 * Get paginated list of clearance requests for an officer's department(s).
 */
export const getDepartmentRequests = async (officerUserId, query) => {
  const { page, limit, offset } = parsePagination(query);

  // Get departments assigned to this officer
  const assignments = await DepartmentOfficer.findAll({
    where: { userId: officerUserId, isActive: true },
    attributes: ["departmentId"],
  });
  const departmentIds = assignments.map((a) => a.departmentId);

  if (departmentIds.length === 0) {
    return { requests: [], meta: buildPaginationMeta(0, page, limit) };
  }

  const whereClause = { departmentId: departmentIds };

  // Filters
  if (query.status) whereClause.status = query.status;
  if (query.departmentId) whereClause.departmentId = query.departmentId;

  const { count, rows } = await ClearanceRequest.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Student,
        as: "student",
        include: [{ model: User, as: "user", attributes: ["id", "firstName", "lastName", "email"] }],
      },
      { model: Department, as: "department", attributes: ["id", "name", "code"] },
    ],
    order: [["submittedAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return { requests: rows, meta: buildPaginationMeta(count, page, limit) };
};

/**
 * Get a single pending request for officer review.
 */
export const getRequestForReview = async (requestId, officerUserId) => {
  const request = await ClearanceRequest.findByPk(requestId, {
    include: [
      { model: Department, as: "department" },
      {
        model: Student,
        as: "student",
        include: [{ model: User, as: "user", attributes: ["id", "firstName", "lastName", "email", "phoneNumber"] }],
      },
      {
        model: ClearanceApproval,
        as: "approvals",
        include: [{ model: User, as: "officer", attributes: ["id", "firstName", "lastName", "role"] }],
        order: [["actionDate", "ASC"]],
      },
    ],
  });

  if (!request) throw new ApiError(404, "Clearance request not found.");

  // Verify officer belongs to this department
  if (officerUserId) {
    await verifyOfficerDepartment(officerUserId, request.departmentId);
  }

  return request;
};

/**
 * Approve a clearance request.
 */
export const approveRequest = async ({ requestId, officerUserId, remarks }) => {
  return sequelize.transaction(async (t) => {
    const request = await ClearanceRequest.findByPk(requestId, { transaction: t, lock: true });
    if (!request) throw new ApiError(404, "Clearance request not found.");

    if (!["submitted", "under_review"].includes(request.status)) {
      throw new ApiError(409, `Cannot approve a request with status: ${request.status.replace(/_/g, " ")}.`);
    }

    await verifyOfficerDepartment(officerUserId, request.departmentId);

    // Guard: officer cannot approve their own clearance
    const student = await Student.findByPk(request.studentId);
    if (student && student.userId === officerUserId) {
      throw new ApiError(403, "You cannot approve your own clearance request.");
    }

    await request.update(
      {
        status: "approved",
        reviewedAt: new Date(),
        approvedAt: new Date(),
        reviewedBy: officerUserId,
        officerRemarks: remarks || null,
      },
      { transaction: t }
    );

    await ClearanceApproval.create(
      {
        clearanceRequestId: requestId,
        officerId: officerUserId,
        action: "approved",
        remarks: remarks || null,
        actionDate: new Date(),
        submissionSnapshot: request.submissionCount,
      },
      { transaction: t }
    );

    return request;
  });
};

/**
 * Reject a clearance request.
 */
export const rejectRequest = async ({ requestId, officerUserId, remarks }) => {
  return sequelize.transaction(async (t) => {
    const request = await ClearanceRequest.findByPk(requestId, { transaction: t, lock: true });
    if (!request) throw new ApiError(404, "Clearance request not found.");

    if (!["submitted", "under_review"].includes(request.status)) {
      throw new ApiError(409, `Cannot reject a request with status: ${request.status.replace(/_/g, " ")}.`);
    }

    await verifyOfficerDepartment(officerUserId, request.departmentId);

    await request.update(
      {
        status: "rejected",
        reviewedAt: new Date(),
        rejectedAt: new Date(),
        reviewedBy: officerUserId,
        officerRemarks: remarks,
      },
      { transaction: t }
    );

    await ClearanceApproval.create(
      {
        clearanceRequestId: requestId,
        officerId: officerUserId,
        action: "rejected",
        remarks,
        actionDate: new Date(),
        submissionSnapshot: request.submissionCount,
      },
      { transaction: t }
    );

    return request;
  });
};

/**
 * Request additional information from the student.
 */
export const requestMoreInfo = async ({ requestId, officerUserId, remarks }) => {
  return sequelize.transaction(async (t) => {
    const request = await ClearanceRequest.findByPk(requestId, { transaction: t, lock: true });
    if (!request) throw new ApiError(404, "Clearance request not found.");

    if (!["submitted", "under_review"].includes(request.status)) {
      throw new ApiError(409, `Cannot request information on a request with status: ${request.status.replace(/_/g, " ")}.`);
    }

    await verifyOfficerDepartment(officerUserId, request.departmentId);

    await request.update(
      {
        status: "more_info_required",
        reviewedAt: new Date(),
        reviewedBy: officerUserId,
        officerRemarks: remarks,
      },
      { transaction: t }
    );

    await ClearanceApproval.create(
      {
        clearanceRequestId: requestId,
        officerId: officerUserId,
        action: "more_info_required",
        remarks,
        actionDate: new Date(),
        submissionSnapshot: request.submissionCount,
      },
      { transaction: t }
    );

    return request;
  });
};

/**
 * Mark a request as "under review" (officer picks it up).
 */
export const markUnderReview = async ({ requestId, officerUserId }) => {
  const request = await ClearanceRequest.findByPk(requestId);
  if (!request) throw new ApiError(404, "Clearance request not found.");

  if (request.status !== "submitted") {
    throw new ApiError(409, "Only submitted requests can be marked as under review.");
  }

  await verifyOfficerDepartment(officerUserId, request.departmentId);

  await request.update({ status: "under_review", reviewedAt: new Date(), reviewedBy: officerUserId });
  return request;
};

/**
 * Post-approval hook: recalculate percentage and send notification.
 */
export const postDecisionActions = async ({ request, action, studentUserId, departmentName }) => {
  // Recalculate clearance percentage
  if (["approved", "rejected"].includes(action)) {
    const application = await ClearanceApplication.findByPk(request.applicationId);
    if (application) {
      await recalculateClearancePercentage(request.applicationId);
    }
  }

  // Create notification for student
  const notifConfig = {
    approved: {
      type: "clearance_approved",
      title: "Clearance Approved",
      message: `Your clearance request for ${departmentName} has been approved.`,
    },
    rejected: {
      type: "clearance_rejected",
      title: "Clearance Rejected",
      message: `Your clearance request for ${departmentName} was rejected. Please review the officer's remarks.`,
    },
    more_info_required: {
      type: "more_info_required",
      title: "Additional Information Required",
      message: `The ${departmentName} officer has requested additional information for your clearance.`,
    },
  };

  const config = notifConfig[action];
  if (config && studentUserId) {
    await Notification.create({
      userId: studentUserId,
      type: config.type,
      title: config.title,
      message: config.message,
      relatedEntityType: "clearance_request",
      relatedEntityId: request.id,
    });
  }
};
