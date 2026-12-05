import { Department, ClearanceRequirement, DepartmentOfficer, User } from "../models/index.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

/**
 * GET /api/departments
 */
export const getAllDepartments = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.active !== "false") where.isActive = true;

  const departments = await Department.findAll({
    where,
    include: [
      { model: ClearanceRequirement, as: "requirements", where: { isActive: true }, required: false },
    ],
    order: [["sortOrder", "ASC"]],
  });

  res.status(200).json(new ApiResponse(200, { departments }, "Departments retrieved."));
});

/**
 * GET /api/departments/:id
 */
export const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findByPk(req.params.id, {
    include: [
      { model: ClearanceRequirement, as: "requirements", where: { isActive: true }, required: false },
      {
        model: DepartmentOfficer,
        as: "officers",
        where: { isActive: true },
        required: false,
        include: [{ model: User, as: "user", attributes: ["id", "firstName", "lastName", "email"] }],
      },
    ],
  });

  if (!department) throw new ApiError(404, "Department not found.");

  res.status(200).json(new ApiResponse(200, { department }, "Department retrieved."));
});

/**
 * POST /api/departments  (admin)
 */
export const createDepartment = asyncHandler(async (req, res) => {
  const { name, code, description, icon, isMandatory, sortOrder, clearanceInstructions } = req.body;

  const existing = await Department.findOne({ where: { code: code.toUpperCase() } });
  if (existing) throw new ApiError(409, `Department with code '${code}' already exists.`);

  const department = await Department.create({
    name, code: code.toUpperCase(), description, icon, isMandatory, sortOrder, clearanceInstructions,
  });

  await logAudit({ userId: req.user.id, action: "department.create", entityType: "Department", entityId: department.id, description: `Created department: ${name}`, ipAddress: getIp(req) });

  res.status(201).json(new ApiResponse(201, { department }, "Department created successfully."));
});

/**
 * PUT /api/departments/:id  (admin)
 */
export const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByPk(req.params.id);
  if (!department) throw new ApiError(404, "Department not found.");

  const allowed = ["name", "description", "icon", "isMandatory", "isActive", "sortOrder", "clearanceInstructions"];
  const updates = {};
  allowed.forEach((field) => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });

  if (req.body.code) updates.code = req.body.code.toUpperCase();

  await department.update(updates);

  await logAudit({ userId: req.user.id, action: "department.update", entityType: "Department", entityId: department.id, description: `Updated department: ${department.name}`, ipAddress: getIp(req) });

  res.status(200).json(new ApiResponse(200, { department }, "Department updated."));
});

/**
 * DELETE /api/departments/:id  (admin — soft delete via isActive)
 */
export const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByPk(req.params.id);
  if (!department) throw new ApiError(404, "Department not found.");

  await department.update({ isActive: false });

  await logAudit({ userId: req.user.id, action: "department.deactivate", entityType: "Department", entityId: department.id, description: `Deactivated department: ${department.name}`, ipAddress: getIp(req) });

  res.status(200).json(new ApiResponse(200, null, "Department deactivated."));
});
