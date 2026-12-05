import { Router } from "express";
import * as docController from "../controllers/document.controller.js";
import authenticate from "../middleware/authenticate.js";
import hasPermission from "../middleware/hasPermission.js";
import { handleUpload, uploadDocument } from "../middleware/upload.js";

const router = Router();
router.use(authenticate);

router.post(
  "/upload",
  hasPermission("documents:upload"),
  handleUpload(uploadDocument),
  docController.uploadDocument
);

router.get(
  "/request/:requestId",
  docController.getDocumentsForRequest
);

router.get("/:id/download", docController.downloadDocument);
router.delete("/:id",       hasPermission("documents:upload"), docController.deleteDocument);

export default router;
