"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("departments", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    name: {
      type: Sequelize.STRING(150),
      allowNull: false,
      unique: true,
    },
    code: {
      type: Sequelize.STRING(20),
      allowNull: false,
      unique: true,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    icon: {
      type: Sequelize.STRING(100),
      allowNull: true,
    },
    isMandatory: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    isActive: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    sortOrder: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    clearanceInstructions: {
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
}

export async function down(queryInterface) {
  await queryInterface.dropTable("departments");
}
