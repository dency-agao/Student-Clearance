"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("audit_logs", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    userId: {
      type: Sequelize.UUID,
      allowNull: true,
    },
    action: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    entityType: {
      type: Sequelize.STRING(50),
      allowNull: true,
    },
    entityId: {
      type: Sequelize.STRING(100),
      allowNull: true,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    ipAddress: {
      type: Sequelize.STRING(45),
      allowNull: true,
    },
    userAgent: {
      type: Sequelize.STRING(500),
      allowNull: true,
    },
    metadata: {
      type: Sequelize.JSON,
      allowNull: true,
    },
    status: {
      type: Sequelize.ENUM("success", "failure", "warning"),
      defaultValue: "success",
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  });

  await queryInterface.addIndex("audit_logs", ["userId"]);
  await queryInterface.addIndex("audit_logs", ["action"]);
  await queryInterface.addIndex("audit_logs", ["createdAt"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("audit_logs");
}
