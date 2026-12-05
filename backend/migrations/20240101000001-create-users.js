"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("users", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    firstName: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    lastName: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    email: {
      type: Sequelize.STRING(255),
      allowNull: false,
      unique: true,
    },
    password: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    role: {
      type: Sequelize.ENUM("student", "department_officer", "hod", "registrar", "admin"),
      allowNull: false,
      defaultValue: "student",
    },
    phoneNumber: {
      type: Sequelize.STRING(20),
      allowNull: true,
    },
    profilePhoto: {
      type: Sequelize.STRING(500),
      allowNull: true,
    },
    isActive: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    isEmailVerified: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    lastLoginAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    passwordChangedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    passwordResetToken: {
      type: Sequelize.STRING(255),
      allowNull: true,
    },
    passwordResetExpires: {
      type: Sequelize.DATE,
      allowNull: true,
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

  await queryInterface.addIndex("users", ["email"], { unique: true });
  await queryInterface.addIndex("users", ["role"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("users");
}
