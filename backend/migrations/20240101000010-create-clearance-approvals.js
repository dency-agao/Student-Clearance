"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("clearance_approvals", {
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
    officerId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    action: {
      type: Sequelize.ENUM("approved", "rejected", "more_info_required", "submitted", "resubmitted"),
      allowNull: false,
    },
    remarks: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    actionDate: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    submissionSnapshot: {
      type: Sequelize.INTEGER,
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

  await queryInterface.addIndex("clearance_approvals", ["clearanceRequestId"]);
  await queryInterface.addIndex("clearance_approvals", ["officerId"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("clearance_approvals");
}
