"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("clearance_documents", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    clearanceRequestId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "clearance_requests", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    requirementId: {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: "clearance_requirements", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    },
    uploadedBy: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    originalName: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    storedName: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    filePath: {
      type: Sequelize.STRING(500),
      allowNull: false,
    },
    mimeType: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    fileSize: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    isVerified: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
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

  await queryInterface.addIndex("clearance_documents", ["clearanceRequestId"]);
  await queryInterface.addIndex("clearance_documents", ["uploadedBy"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("clearance_documents");
}
