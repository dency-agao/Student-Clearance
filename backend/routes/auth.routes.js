import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import authenticate from "../middleware/authenticate.js";
import validateRequest from "../middleware/validateRequest.js";
import { authLimiter, passwordResetLimiter } from "../middleware/rateLimiter.js";
import {
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
} from "../validators/auth.validator.js";

const router = Router();

// Public routes
router.post("/login",           authLimiter, loginValidator, validateRequest, authController.login);
router.post("/refresh",         authController.refresh);
router.post("/forgot-password", passwordResetLimiter, forgotPasswordValidator, validateRequest, authController.forgotPassword);
router.post("/reset-password",  passwordResetLimiter, resetPasswordValidator, validateRequest, authController.resetPassword);

// Authenticated routes
router.post("/logout",          authenticate, authController.logout);
router.post("/logout-all",      authenticate, authController.logoutAll);
router.post("/change-password", authenticate, changePasswordValidator, validateRequest, authController.changePassword);
router.get("/me",               authenticate, authController.getMe);

export default router;
