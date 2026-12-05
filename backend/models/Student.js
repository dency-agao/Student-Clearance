import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Student = sequelize.define(
  "Student",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    registrationNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: { notEmpty: true },
    },
    course: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    faculty: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    academicDepartment: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    yearOfStudy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 10 },
    },
    semester: {
      type: DataTypes.ENUM("1", "2"),
      allowNull: true,
    },
    enrollmentDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    expectedGraduationDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    nationalId: {
      type: DataTypes.STRING(20),
      allowNull: true,
      unique: true,
    },
    gender: {
      type: DataTypes.ENUM("male", "female", "other"),
      allowNull: true,
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    clearanceStatus: {
      type: DataTypes.ENUM("not_started", "in_progress", "completed", "finalized"),
      defaultValue: "not_started",
    },
    clearancePercentage: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.0,
    },
  },
  {
    tableName: "students",
    timestamps: true,
  }
);

export default Student;
