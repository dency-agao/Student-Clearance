"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("clearance_applications", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    studentId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "students", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    academicYearId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "academic_years", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    status: {
      type: Sequelize.ENUM("draft", "in_progress", "completed", "finalized", "rejected"),
      defaultValue: "draft",
    },
    completionPercentage: {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0.0,
    },
    submittedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    completedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    finalizedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    finalizedBy: {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    },
    registrarRemarks: {
      type: Sequelize.TEXT,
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

  await queryInterface.addIndex("clearance_applications", ["studentId", "academicYearId"], {
    unique: true,
    name: "unique_student_academic_year",
  });
  await queryInterface.addIndex("clearance_applications", ["status"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("clearance_applications");
}
