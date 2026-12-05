import { body, param } from "express-validator";

export const submitClearanceValidator = [
  body("departmentId")
    .notEmpty().withMessage("Department ID is required.")
    .isUUID().withMessage("Invalid department ID."),
  body("studentNote")
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage("Student note cannot exceed 2000 characters."),
];

export const approvalActionValidator = [
  body("remarks")
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage("Remarks cannot exceed 2000 characters."),
];

export const rejectActionValidator = [
  body("remarks")
    .notEmpty().withMessage("Rejection reason is required.")
    .trim()
    .isLength({ min: 10, max: 2000 }).withMessage("Remarks must be between 10 and 2000 characters."),
];

export const requestInfoValidator = [
  body("remarks")
    .notEmpty().withMessage("Please specify what additional information is needed.")
    .trim()
    .isLength({ min: 10, max: 2000 }).withMessage("Remarks must be between 10 and 2000 characters."),
];

export const finalizeValidator = [
  body("remarks")
    .optional()
    .trim()
    .isLength({ max: 2000 }),
];
