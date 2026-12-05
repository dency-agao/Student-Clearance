"use strict";
import { v4 as uuidv4 } from "uuid";

export const academicYearId = "a1b2c3d4-0001-0001-0001-000000000001";

export async function up(queryInterface) {
  await queryInterface.bulkInsert("academic_years", [
    {
      id: academicYearId,
      name: "2024/2025",
      startDate: "2024-09-01",
      endDate: "2025-08-31",
      isCurrent: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      name: "2023/2024",
      startDate: "2023-09-01",
      endDate: "2024-08-31",
      isCurrent: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("academic_years", null, {});
}
