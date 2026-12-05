"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("students", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    userId: {
      type: Sequelize.UUID,
      allowNull: false,
      unique: true,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    registrationNumber: {
      type: Sequelize.STRING(50),
      allowNull: false,
      unique: true,
    },
    course: {
      type: Sequelize.STRING(200),
      allowNull: false,
    },
    faculty: {
      type: Sequelize.STRING(200),
      allowNull: true,
    },
    academicDepartment: {
      type: Sequelize.STRING(200),
      allowNull: true,
    },
    yearOfStudy: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    semester: {
      type: Sequelize.ENUM("1", "2"),
      allowNull: true,
    },
    enrollmentDate: {
      type: Sequelize.DATEONLY,
      allowNull: true,
    },
    expectedGraduationDate: {
      type: Sequelize.DATEONLY,
      allowNull: true,
    },
    nationalId: {
      type: Sequelize.STRING(20),
      allowNull: true,
      unique: true,
    },
    gender: {
      type: Sequelize.ENUM("male", "female", "other"),
      allowNull: true,
    },
    dateOfBirth: {
      type: Sequelize.DATEONLY,
      allowNull: true,
    },
    address: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    clearanceStatus: {
      type: Sequelize.ENUM("not_started", "in_progress", "completed", "finalized"),
      defaultValue: "not_started",
    },
    clearancePercentage: {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0.0,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  });

  await queryInterface.addIndex("students", ["registrationNumber"], { unique: true });
  await queryInterface.addIndex("students", ["userId"], { unique: true });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("students");
}
