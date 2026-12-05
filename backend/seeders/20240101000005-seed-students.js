"use strict";
import { v4 as uuidv4 } from "uuid";
import { userIds } from "./20240101000004-seed-users.js";

export const studentIds = {
  student1: "s0000001-0000-0000-0000-000000000001",
  student2: "s0000002-0000-0000-0000-000000000002",
};

export async function up(queryInterface) {
  await queryInterface.bulkInsert("students", [
    {
      id: studentIds.student1,
      userId: userIds.student1,
      registrationNumber: "SCU/CS/2021/001",
      course: "Bachelor of Science in Computer Science",
      faculty: "Faculty of Science and Technology",
      academicDepartment: "Department of Computer Science",
      yearOfStudy: 4,
      semester: "2",
      enrollmentDate: "2021-09-01",
      expectedGraduationDate: "2025-08-31",
      nationalId: "12345678",
      gender: "male",
      dateOfBirth: "2000-05-15",
      address: "P.O. Box 100, Nairobi, Kenya",
      clearanceStatus: "not_started",
      clearancePercentage: 0.0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: studentIds.student2,
      userId: userIds.student2,
      registrationNumber: "SCU/BA/2021/042",
      course: "Bachelor of Arts in Business Administration",
      faculty: "Faculty of Business and Economics",
      academicDepartment: "Department of Business Administration",
      yearOfStudy: 4,
      semester: "2",
      enrollmentDate: "2021-09-01",
      expectedGraduationDate: "2025-08-31",
      nationalId: "87654321",
      gender: "female",
      dateOfBirth: "2001-02-20",
      address: "P.O. Box 200, Mombasa, Kenya",
      clearanceStatus: "not_started",
      clearancePercentage: 0.0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("students", null, {});
}
