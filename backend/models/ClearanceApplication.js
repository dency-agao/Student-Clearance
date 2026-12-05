import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// One ClearanceApplication per student per academic year — umbrella record
const ClearanceApplication = sequelize.define(
  "ClearanceApplication",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "students", key: "id" },
      onDelete: "CASCADE",
    },
    academicYearId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "academic_years", key: "id" },
    },
    status: {
      type: DataTypes.ENUM(
        "draft",
        "in_progress",
        "completed",
        "finalized",
        "rejected"
      ),
      defaultValue: "draft",
    },
    completionPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.0,
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    finalizedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    finalizedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
    },
    registrarRemarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "clearance_applications",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["studentId", "academicYearId"],
      },
    ],
  }
);

export default ClearanceApplication;
