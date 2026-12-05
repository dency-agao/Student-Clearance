import { Op } from "sequelize";
import {
  User, Student, Department, DepartmentOfficer, ClearanceApplication,
  ClearanceRequest, AuditLog, AcademicYear, Certificate,
} from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import { parsePagination, buildPaginationMeta } from "../utils/pagination.js";

export const getDashboardStats = async () => {
  const [totalUsers, totalStudents, totalDepartments, totalApplications,
    finalized, inProgress, completed, totalAuditLogs] = await Promise.all([
    User.count({ where: { isActive: true } }),
    Student.count(),
    Department.count({ where: { isActive: true } }),
    ClearanceApplication.count(),
    ClearanceApplication.count({ where: { status: "finalized" } }),
    ClearanceApplication.count({ where: { status: "in_progress" } }),
    ClearanceApplication.count({ where: { status: "completed" } }),
    AuditLog.count(),
  ]);

  const usersByRole = await User.findAll({
    attributes: ["role", [User.sequelize.fn("COUNT", User.sequelize.col("id")), "count"]],
    group: ["role"],
    raw: true,
  });

  const recentActivity = await AuditLog.findAll({
    order: [["createdAt", "DESC"]],
    limit: 10,
    include: [{ model: User, as: undefined, foreignKey: "userId", attributes: ["firstName", "lastName", "email", "role"] }],
  }).catch(() => []);

  return {
    totals: { totalUsers, totalStudents, totalDepartments, totalApplications, finalized, inProgress, completed, totalAuditLogs },
    usersByRole,
    recentActivity,
  };
};

export const getUsers = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const where = {};
  if (query.role) where.role = query.role;
  if (query.isActive !== undefined) where.isActive = query.isActive === "true";
  if (query.search) {
    where[Op.or] = [
      { firstName: { [Op.like]: `%${query.search}%` } },
      { lastName: { [Op.like]: `%${query.search}%` } },
      { email: { [Op.like]: `%${query.search}%` } },
    ];
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] },
    order: [["createdAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return { users: rows, meta: buildPaginationMeta(count, page, limit) };
};

export const getUserById = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] },
    include: [{ model: Student, as: "student" }],
  });
  if (!user) throw new ApiError(404, "User not found.");
  return user;
};

export const createUser = async (data) => {
  const { firstName, lastName, email, password, role, phoneNumber } = data;

  const existing = await User.findOne({ where: { email } });
  if (existing) throw new ApiError(409, `Email '${email}' is already registered.`);

  const user = await User.create({ firstName, lastName, email, password, role, phoneNumber });

  if (role === "student" && data.registrationNumber) {
    await Student.create({
      userId: user.id,
      registrationNumber: data.registrationNumber,
      course: data.course || "Not specified",
      faculty: data.faculty,
      academicDepartment: data.academicDepartment,
    });
  }

  const { password: _, ...safeUser } = user.toJSON();
  return safeUser;
};

export const updateUser = async (id, data) => {
  const user = await User.findByPk(id);
  if (!user) throw new ApiError(404, "User not found.");

  const allowed = ["firstName", "lastName", "phoneNumber", "isActive", "role"];
  const updates = {};
  allowed.forEach((f) => { if (data[f] !== undefined) updates[f] = data[f]; });

  if (data.role && data.role !== user.role) {
    updates.role = data.role;
  }

  await user.update(updates);
  const { password: _, ...safe } = user.toJSON();
  return safe;
};

export const getAuditLogs = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const where = {};
  if (query.action) where.action = { [Op.like]: `%${query.action}%` };
  if (query.userId) where.userId = query.userId;
  if (query.status) where.status = query.status;

  const { count, rows } = await AuditLog.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  return { logs: rows, meta: buildPaginationMeta(count, page, limit) };
};

export const assignOfficerToDepartment = async ({ userId, departmentId, isPrimary }) => {
  const user = await User.findOne({ where: { id: userId, role: { [Op.in]: ["department_officer", "hod"] } } });
  if (!user) throw new ApiError(404, "Officer user not found or has incorrect role.");

  const dept = await Department.findByPk(departmentId);
  if (!dept) throw new ApiError(404, "Department not found.");

  const [assignment, created] = await DepartmentOfficer.findOrCreate({
    where: { userId, departmentId },
    defaults: { isPrimary: isPrimary || false, isActive: true, assignedAt: new Date() },
  });

  if (!created) {
    await assignment.update({ isPrimary: isPrimary || assignment.isPrimary, isActive: true });
  }

  return assignment;
};

export const removeOfficerFromDepartment = async (assignmentId) => {
  const assignment = await DepartmentOfficer.findByPk(assignmentId);
  if (!assignment) throw new ApiError(404, "Assignment not found.");
  await assignment.update({ isActive: false });
};

export const getAcademicYears = async () => {
  return AcademicYear.findAll({ order: [["startDate", "DESC"]] });
};

export const setCurrentAcademicYear = async (yearId) => {
  await AcademicYear.update({ isCurrent: false }, { where: {} });
  await AcademicYear.update({ isCurrent: true }, { where: { id: yearId } });
  return AcademicYear.findByPk(yearId);
};
