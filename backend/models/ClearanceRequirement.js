import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ClearanceRequirement = sequelize.define(
  "ClearanceRequirement",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    departmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "departments", key: "id" },
      onDelete: "CASCADE",
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isDocumentRequired: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    acceptedFileTypes: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: "comma-separated: pdf,jpg,png",
      defaultValue: "pdf,jpg,png",
    },
    isMandatory: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "clearance_requirements",
    timestamps: true,
  }
);

export default ClearanceRequirement;
