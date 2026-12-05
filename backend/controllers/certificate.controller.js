import * as certService from "../services/certificate.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit, getIp } from "../utils/auditLogger.js";

/**
 * POST /api/certificates/generate  (registrar)
 */
export const generateCertificate = asyncHandler(async (req, res) => {
  const { applicationId } = req.body;
  if (!applicationId) {
    return res.status(400).json(new ApiResponse(400, null, "Application ID is required."));
  }

  const certificate = await certService.generateCertificate({
    applicationId,
    registrarUserId: req.user.id,
  });

  await logAudit({
    userId: req.user.id,
    action: "certificate.generate",
    entityType: "Certificate",
    entityId: certificate.id,
    description: `Generated certificate ${certificate.certificateNumber} for application ${applicationId}.`,
    ipAddress: getIp(req),
  });

  res.status(201).json(new ApiResponse(201, { certificate }, "Certificate generated successfully."));
});

/**
 * GET /api/certificates/my-certificate  (student)
 */
export const getMyCertificate = asyncHandler(async (req, res) => {
  const certificate = await certService.getMyCertificate(req.user.id);
  res.status(200).json(new ApiResponse(200, { certificate }, "Certificate retrieved."));
});

/**
 * GET /api/certificates/download  (student)
 */
export const downloadCertificate = asyncHandler(async (req, res) => {
  const { filePath, fileName } = await certService.getCertificateFile(req.user.id);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.sendFile(filePath, { root: "/" });
});

/**
 * GET /api/certificates/verify/:verificationCode  (public)
 */
export const verifyCertificate = asyncHandler(async (req, res) => {
  const result = await certService.verifyCertificate(req.params.verificationCode);
  const statusCode = result.isValid ? 200 : 404;
  res.status(statusCode).json(new ApiResponse(statusCode, result, result.message));
});
