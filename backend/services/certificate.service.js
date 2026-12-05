import path from "path";
import fs from "fs";
import { sequelize, Certificate, ClearanceApplication, Student, User, AcademicYear, Notification } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import { generateVerificationCode, generateCertificateNumber } from "../utils/tokenGenerator.js";
import { generateCertificatePDF } from "../utils/generateCertificate.js";
import env from "../config/environment.js";

/**
 * Registrar finalizes clearance and generates a certificate.
 */
export const generateCertificate = async ({ applicationId, registrarUserId }) => {
  return sequelize.transaction(async (t) => {
    const application = await ClearanceApplication.findByPk(applicationId, {
      include: [
        {
          model: Student,
          as: "student",
          include: [{ model: User, as: "user", attributes: ["firstName", "lastName", "email"] }],
        },
        { model: AcademicYear, as: "academicYear" },
      ],
      transaction: t,
      lock: true,
    });

    if (!application) throw new ApiError(404, "Clearance application not found.");
    if (application.status !== "completed") {
      throw new ApiError(409, "Clearance is not fully completed. All mandatory departments must be approved first.");
    }

    // Check no certificate already exists
    const existing = await Certificate.findOne({ where: { applicationId }, transaction: t });
    if (existing) throw new ApiError(409, "Certificate already issued for this application.");

    const registrar = await User.findByPk(registrarUserId);
    const student = application.student;
    const studentUser = student.user;

    const verificationCode = generateVerificationCode();
    const certificateNumber = generateCertificateNumber();
    const issuedDate = new Date().toISOString().split("T")[0];

    // Determine output path
    const certDir = path.join(process.cwd(), env.upload.dir, "certificates");
    fs.mkdirSync(certDir, { recursive: true });
    const fileName = `${certificateNumber.replace(/\//g, "-")}.pdf`;
    const filePath = path.join(certDir, fileName);

    const verificationUrl = `${env.cors.frontendUrl}/verify/${verificationCode}`;

    // Generate PDF
    await generateCertificatePDF(
      {
        studentName: `${studentUser.firstName} ${studentUser.lastName}`,
        registrationNumber: student.registrationNumber,
        course: student.course,
        academicYear: application.academicYear?.name || "",
        issuedDate,
        verificationCode,
        certificateNumber,
        registrarName: `${registrar.firstName} ${registrar.lastName}`,
        institutionName: env.institution.name,
        institutionAddress: env.institution.address,
        verificationUrl,
      },
      filePath
    );

    const certificate = await Certificate.create(
      {
        applicationId,
        studentId: student.id,
        generatedBy: registrarUserId,
        verificationCode,
        certificateNumber,
        issuedDate,
        filePath,
        isValid: true,
      },
      { transaction: t }
    );

    // Finalize application
    await application.update(
      { status: "finalized", finalizedAt: new Date(), finalizedBy: registrarUserId },
      { transaction: t }
    );

    // Update student record
    await student.update({ clearanceStatus: "finalized" }, { transaction: t });

    // Notify student
    await Notification.create(
      {
        userId: studentUser.id,
        type: "clearance_finalized",
        title: "Clearance Certificate Issued",
        message: `Your clearance has been finalized. Your certificate (${certificateNumber}) is now available for download.`,
        relatedEntityType: "certificate",
        relatedEntityId: certificate.id,
      },
      { transaction: t }
    );

    return certificate;
  });
};

/**
 * Student downloads their certificate.
 */
export const getMyCertificate = async (userId) => {
  const student = await Student.findOne({ where: { userId } });
  if (!student) throw new ApiError(404, "Student profile not found.");

  const certificate = await Certificate.findOne({
    where: { studentId: student.id, isValid: true },
    include: [
      { model: ClearanceApplication, as: "application", include: [{ model: AcademicYear, as: "academicYear" }] },
      { model: User, as: "generatedByUser", attributes: ["firstName", "lastName"] },
    ],
    order: [["createdAt", "DESC"]],
  });

  if (!certificate) throw new ApiError(404, "No certificate found. Clearance may not be finalized yet.");

  return certificate;
};

/**
 * Public verification endpoint — exposes minimal data.
 */
export const verifyCertificate = async (verificationCode) => {
  const certificate = await Certificate.findOne({
    where: { verificationCode },
    include: [
      {
        model: Student,
        as: "student",
        attributes: ["registrationNumber", "course"],
        include: [{ model: User, as: "user", attributes: ["firstName", "lastName"] }],
      },
      { model: ClearanceApplication, as: "application", include: [{ model: AcademicYear, as: "academicYear" }] },
    ],
  });

  if (!certificate) {
    return { isValid: false, message: "Certificate not found. This verification code is invalid." };
  }

  return {
    isValid: certificate.isValid,
    certificateNumber: certificate.certificateNumber,
    issuedDate: certificate.issuedDate,
    studentName: `${certificate.student.user.firstName} ${certificate.student.user.lastName}`,
    registrationNumber: certificate.student.registrationNumber,
    course: certificate.student.course,
    academicYear: certificate.application?.academicYear?.name,
    message: certificate.isValid
      ? "This is a valid clearance certificate."
      : "This certificate has been revoked.",
  };
};

/**
 * Download certificate PDF file.
 */
export const getCertificateFile = async (userId) => {
  const student = await Student.findOne({ where: { userId } });
  if (!student) throw new ApiError(404, "Student profile not found.");

  const certificate = await Certificate.findOne({
    where: { studentId: student.id, isValid: true },
    order: [["createdAt", "DESC"]],
  });

  if (!certificate || !certificate.filePath) {
    throw new ApiError(404, "Certificate file not found.");
  }

  // Increment download count
  await certificate.increment("downloadCount");

  return {
    filePath: certificate.filePath,
    fileName: `clearance-certificate-${certificate.certificateNumber.replace(/\//g, "-")}.pdf`,
  };
};
