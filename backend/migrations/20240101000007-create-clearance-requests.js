"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("clearance_requests", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    applicationId: {
      type: Sequelize.UUID,
      allowNull: false,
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
    departmentId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "departments", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    status: {
      type: Sequelize.ENUM(
        "not_started",
        "draft",
        "submitted",
        "under_review",
        "more_info_required",
        "approved",
        "rejected"
      ),
      defaultValue: "not_started",
    },
    studentNote: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    submittedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    reviewedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    approvedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    rejectedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    reviewedBy: {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    },
    officerRemarks: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    submissionCount: {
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

  await queryInterface.addIndex("clearance_requests", ["applicationId", "departmentId"], {
    unique: true,
    name: "unique_application_department",
  });
  await queryInterface.addIndex("clearance_requests", ["studentId"]);
  await queryInterface.addIndex("clearance_requests", ["status"]);
  await queryInterface.addIndex("clearance_requests", ["departmentId"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("clearance_requests");
}
