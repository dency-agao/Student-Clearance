"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("certificates", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    applicationId: {
      type: Sequelize.UUID,
      allowNull: false,
      unique: true,
      references: { model: "clearance_applications", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    studentId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "students", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    generatedBy: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    verificationCode: {
      type: Sequelize.STRING(50),
      allowNull: false,
      unique: true,
    },
    certificateNumber: {
      type: Sequelize.STRING(100),
      allowNull: false,
      unique: true,
    },
    issuedDate: {
      type: Sequelize.DATEONLY,
      allowNull: false,
    },
    filePath: {
      type: Sequelize.STRING(500),
      allowNull: true,
    },
    isValid: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    revokedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    revokedBy: {
      type: Sequelize.UUID,
      allowNull: true,
    },
    revokeReason: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    downloadCount: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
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

  await queryInterface.addIndex("certificates", ["verificationCode"], { unique: true });
  await queryInterface.addIndex("certificates", ["studentId"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("certificates");
}
