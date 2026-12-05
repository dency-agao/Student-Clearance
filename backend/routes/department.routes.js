import { Router } from "express";
import * as deptController from "../controllers/department.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import validateRequest from "../middleware/validateRequest.js";
import { createDepartmentValidator, updateDepartmentValidator } from "../validators/department.validator.js";

const router = Router();

// All users can list departments (needed for student dashboard)
router.get("/",    authenticate, deptController.getAllDepartments);
router.get("/:id", authenticate, deptController.getDepartmentById);

// Admin only
router.post("/",    authenticate, hasPermission("*"), createDepartmentValidator, validateRequest, deptController.createDepartment);
router.put("/:id",  authenticate, hasPermission("*"), updateDepartmentValidator, validateRequest, deptController.updateDepartment);
router.delete("/:id", authenticate, hasPermission("*"), deptController.deleteDepartment);

export default router;
