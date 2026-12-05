"use strict";
import { v4 as uuidv4 } from "uuid";
import { userIds } from "./20240101000004-seed-users.js";
import { departmentIds } from "./20240101000002-seed-departments.js";

export async function up(queryInterface) {
  await queryInterface.bulkInsert("department_officers", [
    {
      id: uuidv4(),
      userId: userIds.officer_academic,
      departmentId: departmentIds.academic,
      isPrimary: false,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.hod_academic,
      departmentId: departmentIds.academic,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.officer_library,
      departmentId: departmentIds.library,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.officer_finance,
      departmentId: departmentIds.finance,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.officer_ict,
      departmentId: departmentIds.ict,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.officer_accommodation,
      departmentId: departmentIds.accommodation,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.officer_studentAffairs,
      departmentId: departmentIds.studentAffairs,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      userId: userIds.officer_sports,
      departmentId: departmentIds.sports,
      isPrimary: true,
      isActive: true,
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("department_officers", null, {});
}
