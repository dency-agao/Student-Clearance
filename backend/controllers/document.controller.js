import * as documentService from "../services/document.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const uploadDocument = asyncHandler(async (req, res) => {
  const { clearanceRequestId, requirementId, description } = req.body;

  const document = await documentService.uploadDocument({
    file: req.file,
    clearanceRequestId,
    requirementId,
    userId: req.user.id,
    description,
  });

  res.status(201).json(new ApiResponse(201, { document }, "Document uploaded successfully."));
});

export const getDocumentsForRequest = asyncHandler(async (req, res) => {
  const documents = await documentService.getDocumentsForRequest(
    req.params.requestId,
    req.user.id,
    req.user.role
  );
  res.status(200).json(new ApiResponse(200, { documents }, "Documents retrieved."));
});

export const downloadDocument = asyncHandler(async (req, res) => {
  const { filePath, originalName, mimeType } = await documentService.getDocumentFile(
    req.params.id,
    req.user.id,
    req.user.role
  );

  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${originalName}"`);
  res.sendFile(filePath, { root: "/" });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  await documentService.deleteDocument(req.params.id, req.user.id);
  res.status(200).json(new ApiResponse(200, null, "Document deleted."));
});
