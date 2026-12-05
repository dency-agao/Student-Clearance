import { Router } from "express";
import * as approvalController from "../controllers/approval.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import validateRequest from "../middleware/validateRequest.js";
import { approvalActionValidator, rejectActionValidator, requestInfoValidator } from "../validators/clearance.validator.js";

const router = Router();

router.use(authenticate);
router.use(hasPermission("clearance:approve"));

router.get("/",           approvalController.getPendingRequests);
router.get("/:id",        approvalController.getRequestDetail);
router.patch("/:id/review",             approvalController.markUnderReview);
router.post("/:id/approve",             approvalActionValidator, validateRequest, approvalController.approveRequest);
router.post("/:id/reject",              rejectActionValidator,   validateRequest, approvalController.rejectRequest);
router.post("/:id/request-information", requestInfoValidator,    validateRequest, approvalController.requestInformation);

export default router;
