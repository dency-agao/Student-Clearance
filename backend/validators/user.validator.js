import { body, param } from "express-validator";

export const createUserValidator = [
  body("firstName").trim().notEmpty().withMessage("First name is required.").isLength({ max: 100 }),
  body("lastName").trim().notEmpty().withMessage("Last name is required.").isLength({ max: 100 }),
  body("email").trim().notEmpty().withMessage("Email is required.").isEmail().withMessage("Invalid email.").normalizeEmail(),
  body("password")
    .notEmpty().withMessage("Password is required.")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters.")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage("Password must contain uppercase, lowercase, and a number."),
  body("role")
    .notEmpty().withMessage("Role is required.")
    .isIn(["student", "department_officer", "hod", "registrar", "admin"])
    .withMessage("Invalid role."),
  body("phoneNumber").optional().isMobilePhone().withMessage("Invalid phone number."),
];

export const updateUserValidator = [
  body("firstName").optional().trim().notEmpty().isLength({ max: 100 }),
  body("lastName").optional().trim().notEmpty().isLength({ max: 100 }),
  body("phoneNumber").optional().isMobilePhone().withMessage("Invalid phone number."),
  body("isActive").optional().isBoolean(),
  body("role")
    .optional()
    .isIn(["student", "department_officer", "hod", "registrar", "admin"])
    .withMessage("Invalid role."),
];

export const updateProfileValidator = [
  body("firstName").optional().trim().notEmpty().isLength({ max: 100 }),
  body("lastName").optional().trim().notEmpty().isLength({ max: 100 }),
  body("phoneNumber").optional().isMobilePhone().withMessage("Invalid phone number."),
];

export const updateStudentProfileValidator = [
  body("course").optional().trim().notEmpty().isLength({ max: 200 }),
  body("faculty").optional().trim().isLength({ max: 200 }),
  body("academicDepartment").optional().trim().isLength({ max: 200 }),
  body("address").optional().trim(),
  body("phoneNumber").optional().isMobilePhone(),
];
