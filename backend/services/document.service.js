import path from "path";
import fs from "fs";
import { ClearanceDocument, ClearanceRequest, Student, DepartmentOfficer } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import env from "../config/environment.js";

export const uploadDocument = async ({ file, clearanceRequestId, requirementId, userId, description }) => {
  if (!file) throw new ApiError(400, "No file uploaded.");

  const request = await ClearanceRequest.findByPk(clearanceRequestId);
  if (!request) throw new ApiError(404, "Clearance request not found.");

  // Student can only upload to their own requests
  const student = await Student.findOne({ where: { userId } });
  if (student && request.studentId !== student.id) {
    throw new ApiError(403, "You can only upload documents for your own clearance requests.");
  }

  // Only allow upload when editable
  const editableStatuses = ["not_started", "draft", "submitted", "more_info_required", "rejected"];
  if (!editableStatuses.includes(request.status)) {
    throw new ApiError(409, `Cannot upload documents when request status is '${request.status}'.`);
  }

  const document = await ClearanceDocument.create({
    clearanceRequestId,
    requirementId: requirementId || null,
    uploadedBy: userId,
    originalName: file.originalname,
    storedName: file.filename,
    filePath: file.path,
    mimeType: file.mimetype,
    fileSize: file.size,
    description: description || null,
  });

  return document;
};

export const getDocumentsForRequest = async (clearanceRequestId, userId, role) => {
  const request = await ClearanceRequest.findByPk(clearanceRequestId);
  if (!request) throw new ApiError(404, "Clearance request not found.");

  // Access check
  if (role === "student") {
    const student = await Student.findOne({ where: { userId } });
    if (!student || request.studentId !== student.id) {
      throw new ApiError(403, "Access denied.");
    }
  } else if (["department_officer", "hod"].includes(role)) {
    const assignment = await DepartmentOfficer.findOne({
      where: { userId, departmentId: request.departmentId, isActive: true },
    });
    if (!assignment) throw new ApiError(403, "You are not assigned to this department.");
  }

  return ClearanceDocument.findAll({
    where: { clearanceRequestId },
    order: [["createdAt", "DESC"]],
  });
};

export const getDocumentFile = async (documentId, userId, role) => {
  const doc = await ClearanceDocument.findByPk(documentId, {
    include: [{ model: ClearanceRequest, as: "clearanceRequest" }],
  });
  if (!doc) throw new ApiError(404, "Document not found.");

  // Access check
  if (role === "student") {
    const student = await Student.findOne({ where: { userId } });
    if (!student || doc.clearanceRequest.studentId !== student.id) {
      throw new ApiError(403, "Access denied.");
    }
  } else if (["department_officer", "hod"].includes(role)) {
    const assignment = await DepartmentOfficer.findOne({
      where: { userId, departmentId: doc.clearanceRequest.departmentId, isActive: true },
    });
    if (!assignment) throw new ApiError(403, "You are not assigned to this department.");
  }

  if (!fs.existsSync(doc.filePath)) {
    throw new ApiError(404, "File not found on server.");
  }

  return { filePath: doc.filePath, originalName: doc.originalName, mimeType: doc.mimeType };
};

export const deleteDocument = async (documentId, userId) => {
  const doc = await ClearanceDocument.findByPk(documentId, {
    include: [{ model: ClearanceRequest, as: "clearanceRequest" }],
  });
  if (!doc) throw new ApiError(404, "Document not found.");

  if (doc.uploadedBy !== userId) throw new ApiError(403, "You can only delete your own documents.");

  const editableStatuses = ["not_started", "draft", "more_info_required", "rejected"];
  if (!editableStatuses.includes(doc.clearanceRequest.status)) {
    throw new ApiError(409, "Cannot delete documents from a submitted or approved request.");
  }

  // Remove file from disk
  if (fs.existsSync(doc.filePath)) {
    fs.unlinkSync(doc.filePath);
  }

  await doc.destroy();
};
