import { Router } from "express";
import * as reportController from "../controllers/report.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";

const router = Router();
router.use(authenticate);

router.get("/institution",        hasPermission("reports:institution"), reportController.getInstitutionReport);
router.get("/department",         hasPermission("reports:department"),  reportController.getDepartmentReport);
router.get("/students/completed", hasPermission("clearance:read_all"),  reportController.getCompletedStudents);
router.get("/students/pending",   hasPermission("clearance:read_all"),  reportController.getPendingStudents);

export default router;
