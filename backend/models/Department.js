import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Department = sequelize.define(
  "Department",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { notEmpty: true },
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: "Icon name from lucide-react or similar",
    },
    isMandatory: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: "Whether clearance from this department is required for 100%",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    clearanceInstructions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "departments",
    timestamps: true,
  }
);

export default Department;
