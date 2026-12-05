import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const DepartmentOfficer = sequelize.define(
  "DepartmentOfficer",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    departmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "departments", key: "id" },
      onDelete: "CASCADE",
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: "Primary officer / HOD flag",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    assignedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "department_officers",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["userId", "departmentId"],
      },
    ],
  }
);

export default DepartmentOfficer;
