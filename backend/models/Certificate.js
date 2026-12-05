import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Certificate = sequelize.define(
  "Certificate",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    applicationId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: { model: "clearance_applications", key: "id" },
      onDelete: "CASCADE",
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "students", key: "id" },
    },
    generatedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      comment: "Registrar who finalized and generated the certificate",
    },
    verificationCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: "Unique public verification code",
    },
    certificateNumber: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    issuedDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    filePath: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: "Path to generated PDF on disk",
    },
    isValid: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    revokedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    revokedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    revokeReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    downloadCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "certificates",
    timestamps: true,
    indexes: [
      { unique: true, fields: ["verificationCode"] },
      { fields: ["studentId"] },
    ],
  }
);

export default Certificate;
