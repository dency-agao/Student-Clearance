import { Router } from "express";
import * as notifController from "../controllers/notification.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";

const router = Router();
router.use(authenticate);
router.use(hasPermission("notifications:read_own"));

router.get("/",               notifController.getNotifications);
router.get("/unread-count",   notifController.getUnreadCount);
router.patch("/read-all",     notifController.markAllRead);
router.patch("/:id/read",     notifController.markRead);

export default router;
