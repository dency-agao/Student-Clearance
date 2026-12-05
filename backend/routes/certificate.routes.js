import { Router } from "express";
import * as certController from "../controllers/certificate.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";

const router = Router();

// Public verification
router.get("/verify/:verificationCode", certController.verifyCertificate);

// Authenticated
router.get("/my-certificate", authenticate, hasPermission("certificate:download_own"), certController.getMyCertificate);
router.get("/download",       authenticate, hasPermission("certificate:download_own"), certController.downloadCertificate);
router.post("/generate",      authenticate, hasPermission("certificate:generate"),     certController.generateCertificate);

export default router;
