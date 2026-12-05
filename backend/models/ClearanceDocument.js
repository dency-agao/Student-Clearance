import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ClearanceDocument = sequelize.define(
  "ClearanceDocument",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    clearanceRequestId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "clearance_requests", key: "id" },
      onDelete: "CASCADE",
    },
    requirementId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "clearance_requirements", key: "id" },
    },
    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
    },
    originalName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    storedName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: "UUID-based filename on disk",
    },
    filePath: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: "Size in bytes",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "clearance_documents",
    timestamps: true,
  }
);

export default ClearanceDocument;
