import { Op, fn, col, literal } from "sequelize";
import { sequelize, ClearanceApplication, ClearanceRequest, Student, Department, User, Certificate, AcademicYear, DepartmentOfficer } from "../models/index.js";

export const getInstitutionReport = async (query) => {
  const academicYear = await AcademicYear.findOne({ where: { isCurrent: true } });

  const totalApplications = await ClearanceApplication.count();
  const finalized = await ClearanceApplication.count({ where: { status: "finalized" } });
  const completed = await ClearanceApplication.count({ where: { status: "completed" } });
  const inProgress = await ClearanceApplication.count({ where: { status: "in_progress" } });
  const draft = await ClearanceApplication.count({ where: { status: "draft" } });

  // Per-department stats
  const departments = await Department.findAll({ where: { isActive: true }, order: [["sortOrder", "ASC"]] });

  const deptStats = await Promise.all(
    departments.map(async (dept) => {
      const total = await ClearanceRequest.count({ where: { departmentId: dept.id } });
      const approved = await ClearanceRequest.count({ where: { departmentId: dept.id, status: "approved" } });
      const rejected = await ClearanceRequest.count({ where: { departmentId: dept.id, status: "rejected" } });
      const pending = await ClearanceRequest.count({ where: { departmentId: dept.id, status: ["submitted", "under_review"] } });
      const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;
      return { department: dept.name, code: dept.code, total, approved, rejected, pending, approvalRate };
    })
  );

  const totalCertificates = await Certificate.count({ where: { isValid: true } });
  const totalStudents = await Student.count();

  return {
    academicYear: academicYear?.name,
    summary: { totalApplications, finalized, completed, inProgress, draft, totalCertificates, totalStudents },
    departmentStats: deptStats,
  };
};

export const getDepartmentReport = async (officerUserId) => {
  const assignments = await DepartmentOfficer.findAll({
    where: { userId: officerUserId, isActive: true },
    include: [{ model: Department, as: "department" }],
  });

  const results = await Promise.all(
    assignments.map(async ({ department }) => {
      const total = await ClearanceRequest.count({ where: { departmentId: department.id } });
      const submitted = await ClearanceRequest.count({ where: { departmentId: department.id, status: "submitted" } });
      const underReview = await ClearanceRequest.count({ where: { departmentId: department.id, status: "under_review" } });
      const approved = await ClearanceRequest.count({ where: { departmentId: department.id, status: "approved" } });
      const rejected = await ClearanceRequest.count({ where: { departmentId: department.id, status: "rejected" } });
      const moreInfo = await ClearanceRequest.count({ where: { departmentId: department.id, status: "more_info_required" } });
      const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;
      return { department: department.name, code: department.code, total, submitted, underReview, approved, rejected, moreInfo, approvalRate };
    })
  );

  return { departments: results };
};

export const getCompletedStudents = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 20;
  const offset = (page - 1) * limit;

  const { count, rows } = await ClearanceApplication.findAndCountAll({
    where: { status: ["completed", "finalized"] },
    include: [
      {
        model: Student,
        as: "student",
        include: [{ model: User, as: "user", attributes: ["firstName", "lastName", "email"] }],
      },
      { model: AcademicYear, as: "academicYear" },
    ],
    order: [["updatedAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return { applications: rows, total: count, page, totalPages: Math.ceil(count / limit) };
};

export const getPendingStudents = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 20;
  const offset = (page - 1) * limit;

  const { count, rows } = await ClearanceApplication.findAndCountAll({
    where: { status: ["draft", "in_progress"] },
    include: [
      {
        model: Student,
        as: "student",
        include: [{ model: User, as: "user", attributes: ["firstName", "lastName", "email"] }],
      },
      { model: AcademicYear, as: "academicYear" },
    ],
    order: [["updatedAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return { applications: rows, total: count, page, totalPages: Math.ceil(count / limit) };
};
