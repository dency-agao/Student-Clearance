import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// One ClearanceRequest per department per application
const ClearanceRequest = sequelize.define(
  "ClearanceRequest",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    applicationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "clearance_applications", key: "id" },
      onDelete: "CASCADE",
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "students", key: "id" },
    },
    departmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "departments", key: "id" },
    },
    status: {
      type: DataTypes.ENUM(
        "not_started",
        "draft",
        "submitted",
        "under_review",
        "more_info_required",
        "approved",
        "rejected"
      ),
      defaultValue: "not_started",
    },
    studentNote: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: "Notes from the student during submission",
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    rejectedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
    },
    officerRemarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    submissionCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: "Track resubmissions",
    },
  },
  {
    tableName: "clearance_requests",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["applicationId", "departmentId"],
      },
    ],
  }
);

export default ClearanceRequest;
