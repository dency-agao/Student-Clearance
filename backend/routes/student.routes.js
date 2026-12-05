import { Router } from "express";
import * as studentController from "../controllers/student.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import validateRequest from "../middleware/validateRequest.js";
import { updateStudentProfileValidator } from "../validators/user.validator.js";

const router = Router();

router.use(authenticate);

router.get("/dashboard", hasPermission("clearance:read_own"), studentController.getDashboard);
router.get("/profile",   hasPermission("profile:read_own"),   studentController.getProfile);
router.put("/profile",   hasPermission("profile:update_own"), updateStudentProfileValidator, validateRequest, studentController.updateProfile);

export default router;
