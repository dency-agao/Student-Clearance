"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("clearance_requirements", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    departmentId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "departments", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    title: {
      type: Sequelize.STRING(200),
      allowNull: false,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    isDocumentRequired: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    acceptedFileTypes: {
      type: Sequelize.STRING(100),
      allowNull: true,
      defaultValue: "pdf,jpg,png",
    },
    isMandatory: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    sortOrder: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    isActive: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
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

  await queryInterface.addIndex("clearance_requirements", ["departmentId"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("clearance_requirements");
}
