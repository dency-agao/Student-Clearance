"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("department_officers", {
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
    departmentId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "departments", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    isPrimary: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    isActive: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    assignedAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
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

  await queryInterface.addIndex("department_officers", ["userId", "departmentId"], {
    unique: true,
    name: "unique_user_department",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("department_officers");
}
