import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import env from "../config/environment.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate a clearance certificate PDF.
 *
 * @param {object} data - Certificate data
 * @param {string} outputPath - Absolute path to write the PDF
 * @returns {Promise<string>} - Resolves with the output path
 */
export const generateCertificatePDF = async (data, outputPath) => {
  const {
    studentName,
    registrationNumber,
    course,
    academicYear,
    issuedDate,
    verificationCode,
    certificateNumber,
    registrarName,
    institutionName,
    institutionAddress,
    verificationUrl,
  } = data;

  return new Promise(async (resolve, reject) => {
    try {
      // Generate QR code as data URL
      const qrDataUrl = await QRCode.toDataURL(verificationUrl || verificationCode, {
        width: 120,
        margin: 1,
        color: { dark: "#3D3025", light: "#FFFFFF" },
      });

      const doc = new PDFDocument({
        size: "A4",
        margin: 60,
        info: {
          Title: `Clearance Certificate - ${studentName}`,
          Author: institutionName,
          Subject: "Student Clearance Certificate",
        },
      });

      const writeStream = fs.createWriteStream(outputPath);
      doc.pipe(writeStream);

      // ── Page border ──────────────────────────────────
      doc
        .rect(30, 30, doc.page.width - 60, doc.page.height - 60)
        .lineWidth(3)
        .strokeColor("#A67C52")
        .stroke();

      doc
        .rect(36, 36, doc.page.width - 72, doc.page.height - 72)
        .lineWidth(1)
        .strokeColor("#C4A484")
        .stroke();

      // ── Header ───────────────────────────────────────
      doc
        .fillColor("#A67C52")
        .fontSize(22)
        .font("Helvetica-Bold")
        .text(institutionName || "ClearCampus University", { align: "center" });

      doc
        .fillColor("#887B6D")
        .fontSize(10)
        .font("Helvetica")
        .text(institutionAddress || "University Road, Nairobi, Kenya", { align: "center" });

      doc.moveDown(0.5);

      // ── Divider ──────────────────────────────────────
      doc
        .moveTo(60, doc.y)
        .lineTo(doc.page.width - 60, doc.y)
        .lineWidth(1.5)
        .strokeColor("#A67C52")
        .stroke();

      doc.moveDown(1);

      // ── Title ────────────────────────────────────────
      doc
        .fillColor("#3D3025")
        .fontSize(18)
        .font("Helvetica-Bold")
        .text("CERTIFICATE OF CLEARANCE", { align: "center" });

      doc.moveDown(0.3);

      doc
        .fillColor("#887B6D")
        .fontSize(10)
        .font("Helvetica")
        .text(`Certificate No: ${certificateNumber}`, { align: "center" });

      doc.moveDown(1.5);

      // ── Body text ─────────────────────────────────────
      doc
        .fillColor("#3D3025")
        .fontSize(11)
        .font("Helvetica")
        .text("This is to certify that the student named below has successfully completed all", { align: "center" })
        .text("departmental clearance requirements and is hereby granted full clearance.", { align: "center" });

      doc.moveDown(1.5);

      // ── Student details table ─────────────────────────
      const leftX = 80;
      const valueX = 260;
      const lineHeight = 22;
      let currentY = doc.y;

      const fields = [
        ["Student Name:", studentName],
        ["Registration Number:", registrationNumber],
        ["Programme:", course],
        ["Academic Year:", academicYear],
        ["Date of Issue:", issuedDate],
      ];

      fields.forEach(([label, value]) => {
        doc
          .fillColor("#887B6D")
          .fontSize(10)
          .font("Helvetica-Bold")
          .text(label, leftX, currentY);

        doc
          .fillColor("#3D3025")
          .fontSize(10)
          .font("Helvetica")
          .text(value || "—", valueX, currentY);

        currentY += lineHeight;
      });

      doc.moveDown(2);

      // ── QR code ───────────────────────────────────────
      const qrBuffer = Buffer.from(qrDataUrl.split(",")[1], "base64");
      const qrX = doc.page.width - 150;
      const qrY = currentY - fields.length * lineHeight - 10;

      doc.image(qrBuffer, qrX, qrY, { width: 90 });
      doc
        .fillColor("#887B6D")
        .fontSize(8)
        .text("Scan to verify", qrX, qrY + 94, { width: 90, align: "center" });

      // ── Verification code ─────────────────────────────
      doc.y = currentY + 20;
      doc
        .fillColor("#A67C52")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text(`Verification Code: ${verificationCode}`, { align: "center" });

      doc.moveDown(2);

      // ── Signature line ────────────────────────────────
      const sigX = doc.page.width / 2 - 80;
      doc
        .moveTo(sigX, doc.y)
        .lineTo(sigX + 160, doc.y)
        .lineWidth(1)
        .strokeColor("#3D3025")
        .stroke();

      doc.moveDown(0.3);
      doc
        .fillColor("#3D3025")
        .fontSize(10)
        .font("Helvetica-Bold")
        .text(registrarName || "University Registrar", { align: "center" });

      doc
        .fillColor("#887B6D")
        .fontSize(9)
        .font("Helvetica")
        .text("University Registrar", { align: "center" });

      // ── Footer ────────────────────────────────────────
      doc
        .fillColor("#887B6D")
        .fontSize(8)
        .text(
          `This certificate was generated electronically by ${institutionName}. Verify at: ${verificationUrl || ""}`,
          60,
          doc.page.height - 70,
          { align: "center", width: doc.page.width - 120 }
        );

      doc.end();

      writeStream.on("finish", () => resolve(outputPath));
      writeStream.on("error", reject);
    } catch (err) {
      reject(err);
    }
  });
};
