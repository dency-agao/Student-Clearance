import { body } from "express-validator";

export const createDepartmentValidator = [
  body("name").trim().notEmpty().withMessage("Department name is required.").isLength({ max: 150 }),
  body("code").trim().notEmpty().withMessage("Department code is required.").isLength({ max: 20 })
    .matches(/^[A-Z0-9_]+$/).withMessage("Code must be uppercase letters, numbers, or underscores."),
  body("description").optional().trim().isLength({ max: 2000 }),
  body("icon").optional().trim().isLength({ max: 100 }),
  body("isMandatory").optional().isBoolean(),
  body("clearanceInstructions").optional().trim().isLength({ max: 5000 }),
  body("sortOrder").optional().isInt({ min: 0 }),
];

export const updateDepartmentValidator = [
  body("name").optional().trim().notEmpty().isLength({ max: 150 }),
  body("code").optional().trim().notEmpty().isLength({ max: 20 })
    .matches(/^[A-Z0-9_]+$/).withMessage("Code must be uppercase letters, numbers, or underscores."),
  body("description").optional().trim().isLength({ max: 2000 }),
  body("icon").optional().trim().isLength({ max: 100 }),
  body("isMandatory").optional().isBoolean(),
  body("isActive").optional().isBoolean(),
  body("clearanceInstructions").optional().trim().isLength({ max: 5000 }),
  body("sortOrder").optional().isInt({ min: 0 }),
];

export const assignOfficerValidator = [
  body("userId").notEmpty().withMessage("User ID is required.").isUUID(),
  body("departmentId").notEmpty().withMessage("Department ID is required.").isUUID(),
  body("isPrimary").optional().isBoolean(),
];
