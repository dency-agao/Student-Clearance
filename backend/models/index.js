import sequelize from "../config/db.js";

import User from "./User.js";
import AcademicYear from "./AcademicYear.js";
import Student from "./Student.js";
import Department from "./Department.js";
import DepartmentOfficer from "./DepartmentOfficer.js";
import ClearanceApplication from "./ClearanceApplication.js";
import ClearanceRequest from "./ClearanceRequest.js";
import ClearanceRequirement from "./ClearanceRequirement.js";
import ClearanceDocument from "./ClearanceDocument.js";
import ClearanceApproval from "./ClearanceApproval.js";
import Notification from "./Notification.js";
import AuditLog from "./AuditLog.js";
import RefreshToken from "./RefreshToken.js";
import Certificate from "./Certificate.js";

// ── User ──────────────────────────────────────────────
User.hasOne(Student, { foreignKey: "userId", as: "student" });
Student.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(RefreshToken, { foreignKey: "userId", as: "refreshTokens" });
RefreshToken.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(Notification, { foreignKey: "userId", as: "notifications" });
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(DepartmentOfficer, { foreignKey: "userId", as: "officerAssignments" });
DepartmentOfficer.belongsTo(User, { foreignKey: "userId", as: "user" });

// ── Department ────────────────────────────────────────
Department.hasMany(DepartmentOfficer, { foreignKey: "departmentId", as: "officers" });
DepartmentOfficer.belongsTo(Department, { foreignKey: "departmentId", as: "department" });

Department.hasMany(ClearanceRequirement, { foreignKey: "departmentId", as: "requirements" });
ClearanceRequirement.belongsTo(Department, { foreignKey: "departmentId", as: "department" });

Department.hasMany(ClearanceRequest, { foreignKey: "departmentId", as: "clearanceRequests" });
ClearanceRequest.belongsTo(Department, { foreignKey: "departmentId", as: "department" });

// ── AcademicYear ──────────────────────────────────────
AcademicYear.hasMany(ClearanceApplication, { foreignKey: "academicYearId", as: "applications" });
ClearanceApplication.belongsTo(AcademicYear, { foreignKey: "academicYearId", as: "academicYear" });

// ── Student ───────────────────────────────────────────
Student.hasMany(ClearanceApplication, { foreignKey: "studentId", as: "applications" });
ClearanceApplication.belongsTo(Student, { foreignKey: "studentId", as: "student" });

Student.hasMany(ClearanceRequest, { foreignKey: "studentId", as: "clearanceRequests" });
ClearanceRequest.belongsTo(Student, { foreignKey: "studentId", as: "student" });

Student.hasMany(Certificate, { foreignKey: "studentId", as: "certificates" });
Certificate.belongsTo(Student, { foreignKey: "studentId", as: "student" });

// ── ClearanceApplication ──────────────────────────────
ClearanceApplication.hasMany(ClearanceRequest, { foreignKey: "applicationId", as: "requests" });
ClearanceRequest.belongsTo(ClearanceApplication, { foreignKey: "applicationId", as: "application" });

ClearanceApplication.hasOne(Certificate, { foreignKey: "applicationId", as: "certificate" });
Certificate.belongsTo(ClearanceApplication, { foreignKey: "applicationId", as: "application" });

// ── ClearanceRequest ──────────────────────────────────
ClearanceRequest.hasMany(ClearanceDocument, { foreignKey: "clearanceRequestId", as: "documents" });
ClearanceDocument.belongsTo(ClearanceRequest, { foreignKey: "clearanceRequestId", as: "clearanceRequest" });

ClearanceRequest.hasMany(ClearanceApproval, { foreignKey: "clearanceRequestId", as: "approvals" });
ClearanceApproval.belongsTo(ClearanceRequest, { foreignKey: "clearanceRequestId", as: "clearanceRequest" });

// ── ClearanceApproval reviewer ────────────────────────
User.hasMany(ClearanceApproval, { foreignKey: "officerId", as: "approvalActions" });
ClearanceApproval.belongsTo(User, { foreignKey: "officerId", as: "officer" });

// ── Document uploader ─────────────────────────────────
User.hasMany(ClearanceDocument, { foreignKey: "uploadedBy", as: "uploadedDocuments" });
ClearanceDocument.belongsTo(User, { foreignKey: "uploadedBy", as: "uploader" });

ClearanceRequirement.hasMany(ClearanceDocument, { foreignKey: "requirementId", as: "documents" });
ClearanceDocument.belongsTo(ClearanceRequirement, { foreignKey: "requirementId", as: "requirement" });

// ── Certificate generator ─────────────────────────────
User.hasMany(Certificate, { foreignKey: "generatedBy", as: "generatedCertificates" });
Certificate.belongsTo(User, { foreignKey: "generatedBy", as: "generatedByUser" });

export {
  sequelize,
  User,
  AcademicYear,
  Student,
  Department,
  DepartmentOfficer,
  ClearanceApplication,
  ClearanceRequest,
  ClearanceRequirement,
  ClearanceDocument,
  ClearanceApproval,
  Notification,
  AuditLog,
  RefreshToken,
  Certificate,
};
