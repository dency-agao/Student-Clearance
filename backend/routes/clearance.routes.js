import { Router } from "express";
import * as clearanceController from "../controllers/clearance.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import validateRequest from "../middleware/validateRequest.js";
import { submitClearanceValidator } from "../validators/clearance.validator.js";

const router = Router();

router.use(authenticate);

router.get("/progress",         hasPermission("clearance:track"),      clearanceController.getProgress);
router.get("/my-applications",  hasPermission("clearance:read_own"),   clearanceController.getMyApplications);
router.post("/submit",          hasPermission("clearance:submit"),     submitClearanceValidator, validateRequest, clearanceController.submitClearance);
router.get("/requests/:id",     clearanceController.getRequestDetail);

export default router;
