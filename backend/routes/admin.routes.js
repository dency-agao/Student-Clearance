import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import validateRequest from "../middleware/validateRequest.js";
import { createUserValidator, updateUserValidator } from "../validators/user.validator.js";
import { assignOfficerValidator } from "../validators/department.validator.js";

const router = Router();
router.use(authenticate);
router.use(hasPermission("*"));  // All admin routes require wildcard

router.get("/dashboard",   adminController.getDashboard);

// Users
router.get("/users",             adminController.getUsers);
router.get("/users/:id",         adminController.getUserById);
router.post("/users",            createUserValidator, validateRequest, adminController.createUser);
router.put("/users/:id",         updateUserValidator, validateRequest, adminController.updateUser);

// Officer assignments
router.post("/officers/assign",                      assignOfficerValidator, validateRequest, adminController.assignOfficer);
router.delete("/officers/:assignmentId/remove",      adminController.removeOfficer);

// Academic years
router.get("/academic-years",                        adminController.getAcademicYears);
router.patch("/academic-years/:yearId/set-current",  adminController.setCurrentAcademicYear);

// Audit logs
router.get("/audit-logs", adminController.getAuditLogs);

export default router;
