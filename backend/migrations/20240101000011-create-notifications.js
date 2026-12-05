"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("notifications", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    userId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    type: {
      type: Sequelize.ENUM(
        "clearance_submitted",
        "clearance_approved",
        "clearance_rejected",
        "more_info_required",
        "clearance_completed",
        "clearance_finalized",
        "new_request",
        "system"
      ),
      allowNull: false,
    },
    title: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    message: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    isRead: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    readAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    relatedEntityType: {
      type: Sequelize.STRING(50),
      allowNull: true,
    },
    relatedEntityId: {
      type: Sequelize.UUID,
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

  await queryInterface.addIndex("notifications", ["userId"]);
  await queryInterface.addIndex("notifications", ["isRead"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("notifications");
}
