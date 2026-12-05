/**
 * Database setup script — syncs models and runs all seeders.
 * Usage:  node scripts/setupDb.js
 *
 * This is the recommended setup path for development.
 * It uses Sequelize's sync({ force: true }) to create all tables,
 * then runs the seed data directly.
 */

import dotenv from "dotenv";
dotenv.config();

import {
  sequelize,
  User,
  AcademicYear,
  Student,
  Department,
  DepartmentOfficer,
  ClearanceApplication,
  ClearanceRequest,
  ClearanceRequirement,
  ClearanceDocument,
  ClearanceApproval,
  Notification,
  AuditLog,
  RefreshToken,
  Certificate,
} from "../models/index.js";

import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const hash = (pw) => bcrypt.hash(pw, 12);

async function setup() {
  try {
    console.log("🔄 Connecting to database...");
    await sequelize.authenticate();
    console.log("✅ Connected.");

    console.log("🔄 Syncing models (force)...");
    await sequelize.sync({ force: true });
    console.log("✅ Tables created.");

    // ── Academic Years ────────────────────────────────
    const academicYearId = "a1b2c3d4-0001-0001-0001-000000000001";
    await AcademicYear.bulkCreate([
      { id: academicYearId, name: "2024/2025", startDate: "2024-09-01", endDate: "2025-08-31", isCurrent: true, isActive: true },
      { id: uuidv4(), name: "2023/2024", startDate: "2023-09-01", endDate: "2024-08-31", isCurrent: false, isActive: true },
    ]);
    console.log("✅ Academic years seeded.");

    // ── Departments ───────────────────────────────────
    const deptIds = {
      academic:       "d0000001-0000-0000-0000-000000000001",
      library:        "d0000002-0000-0000-0000-000000000002",
      finance:        "d0000003-0000-0000-0000-000000000003",
      ict:            "d0000004-0000-0000-0000-000000000004",
      accommodation:  "d0000005-0000-0000-0000-000000000005",
      studentAffairs: "d0000006-0000-0000-0000-000000000006",
      sports:         "d0000007-0000-0000-0000-000000000007",
    };

    await Department.bulkCreate([
      { id: deptIds.academic,       name: "Academic Department",    code: "ACAD",  description: "Handles academic records, examination clearance, and transcript requests.",              icon: "GraduationCap", isMandatory: true,  sortOrder: 1, clearanceInstructions: "Ensure all coursework is completed and examination fees are paid." },
      { id: deptIds.library,        name: "Library",                code: "LIB",   description: "Clears students for borrowed books, overdue fines, and library resources.",                icon: "BookOpen",      isMandatory: true,  sortOrder: 2, clearanceInstructions: "Return all borrowed library materials and clear any outstanding fines." },
      { id: deptIds.finance,        name: "Finance",                code: "FIN",   description: "Verifies payment of tuition fees, accommodation fees, and all other university charges.", icon: "Landmark",      isMandatory: true,  sortOrder: 3, clearanceInstructions: "Ensure all fees including tuition and examination fees are fully paid." },
      { id: deptIds.ict,            name: "ICT Department",         code: "ICT",   description: "Clears students for university IT assets, accounts, and system access.",                  icon: "Monitor",       isMandatory: true,  sortOrder: 4, clearanceInstructions: "Return any borrowed ICT equipment." },
      { id: deptIds.accommodation,  name: "Accommodation / Hostels",code: "ACCOM", description: "Clears students residing in university hostels.",                                          icon: "Home",          isMandatory: false, sortOrder: 5, clearanceInstructions: "Return your room keys and clear hostel fees." },
      { id: deptIds.studentAffairs, name: "Student Affairs",        code: "SA",    description: "Oversees student activities, clubs, societies, and welfare clearance.",                   icon: "Users",         isMandatory: true,  sortOrder: 6, clearanceInstructions: "Ensure all student union obligations are fulfilled." },
      { id: deptIds.sports,         name: "Sports and Games",       code: "SPORT", description: "Clears students who participated in university sports programs.",                          icon: "Trophy",        isMandatory: false, sortOrder: 7, clearanceInstructions: "Return all sports equipment." },
    ]);
    console.log("✅ Departments seeded.");

    // ── Clearance Requirements ────────────────────────
    await ClearanceRequirement.bulkCreate([
      { id: uuidv4(), departmentId: deptIds.academic,       title: "Completed Coursework Confirmation", description: "All coursework submitted.",                isDocumentRequired: false, isMandatory: true,  sortOrder: 1 },
      { id: uuidv4(), departmentId: deptIds.academic,       title: "Examination Fees Receipt",          description: "Upload proof of exam fee payment.",        isDocumentRequired: true,  isMandatory: true,  sortOrder: 2 },
      { id: uuidv4(), departmentId: deptIds.library,        title: "Library Clearance Form",            description: "All books returned and fines cleared.",    isDocumentRequired: false, isMandatory: true,  sortOrder: 1 },
      { id: uuidv4(), departmentId: deptIds.library,        title: "Fine Payment Receipt",              description: "Upload if library fines existed.",         isDocumentRequired: false, isMandatory: false, sortOrder: 2 },
      { id: uuidv4(), departmentId: deptIds.finance,        title: "Fee Statement",                     description: "Current fee statement from portal.",       isDocumentRequired: true,  isMandatory: true,  sortOrder: 1 },
      { id: uuidv4(), departmentId: deptIds.finance,        title: "Payment Confirmation",              description: "Bank slip or payment confirmation.",        isDocumentRequired: true,  isMandatory: true,  sortOrder: 2 },
      { id: uuidv4(), departmentId: deptIds.ict,            title: "Equipment Return Confirmation",     description: "All ICT equipment returned.",              isDocumentRequired: false, isMandatory: true,  sortOrder: 1 },
      { id: uuidv4(), departmentId: deptIds.accommodation,  title: "Room Key Return",                   description: "Room keys and hostel property returned.",  isDocumentRequired: false, isMandatory: true,  sortOrder: 1 },
      { id: uuidv4(), departmentId: deptIds.accommodation,  title: "Hostel Fee Receipt",                description: "Proof of full hostel fee payment.",        isDocumentRequired: true,  isMandatory: true,  sortOrder: 2 },
      { id: uuidv4(), departmentId: deptIds.studentAffairs, title: "Student Union Clearance",           description: "All student union obligations fulfilled.", isDocumentRequired: false, isMandatory: true,  sortOrder: 1 },
      { id: uuidv4(), departmentId: deptIds.sports,         title: "Sports Equipment Return",           description: "All borrowed sports equipment returned.",  isDocumentRequired: false, isMandatory: true,  sortOrder: 1 },
    ]);
    console.log("✅ Clearance requirements seeded.");

    // ── Users ─────────────────────────────────────────
    const uIds = {
      admin:    "u0000001-0000-0000-0000-000000000001",
      registrar:"u0000002-0000-0000-0000-000000000002",
      student1: "u0000003-0000-0000-0000-000000000003",
      student2: "u0000004-0000-0000-0000-000000000004",
      offAcad:  "u0000005-0000-0000-0000-000000000005",
      offLib:   "u0000006-0000-0000-0000-000000000006",
      offFin:   "u0000007-0000-0000-0000-000000000007",
      offIct:   "u0000008-0000-0000-0000-000000000008",
      offAccom: "u0000009-0000-0000-0000-000000000009",
      offSA:    "u0000010-0000-0000-0000-000000000010",
      offSport: "u0000011-0000-0000-0000-000000000011",
      hodAcad:  "u0000012-0000-0000-0000-000000000012",
    };

    // Note: bypassing model hooks by using bulkCreate with individualHooks
    await User.bulkCreate([
      { id: uIds.admin,     firstName: "System",      lastName: "Administrator",  email: "admin@clearcampus.ac.ke",                          password: await hash("Admin@1234"),      role: "admin",             isActive: true, isEmailVerified: true },
      { id: uIds.registrar, firstName: "Grace",       lastName: "Mwangi",         email: "registrar@clearcampus.ac.ke",                      password: await hash("Registrar@1234"),  role: "registrar",         isActive: true, isEmailVerified: true },
      { id: uIds.student1,  firstName: "James",       lastName: "Omondi",         email: "james.omondi@student.clearcampus.ac.ke",           password: await hash("Student@1234"),    role: "student",           isActive: true, isEmailVerified: true },
      { id: uIds.student2,  firstName: "Amina",       lastName: "Hassan",         email: "amina.hassan@student.clearcampus.ac.ke",           password: await hash("Student@1234"),    role: "student",           isActive: true, isEmailVerified: true },
      { id: uIds.offAcad,   firstName: "Peter",       lastName: "Kamau",          email: "officer.academic@clearcampus.ac.ke",               password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.offLib,    firstName: "Sarah",       lastName: "Njoroge",        email: "officer.library@clearcampus.ac.ke",                password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.offFin,    firstName: "David",       lastName: "Otieno",         email: "officer.finance@clearcampus.ac.ke",                password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.offIct,    firstName: "Lucy",        lastName: "Wambua",         email: "officer.ict@clearcampus.ac.ke",                    password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.offAccom,  firstName: "Brian",       lastName: "Mutua",          email: "officer.accommodation@clearcampus.ac.ke",          password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.offSA,     firstName: "Faith",       lastName: "Kimani",         email: "officer.studentaffairs@clearcampus.ac.ke",         password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.offSport,  firstName: "Kevin",       lastName: "Odhiambo",       email: "officer.sports@clearcampus.ac.ke",                 password: await hash("Officer@1234"),    role: "department_officer",isActive: true, isEmailVerified: true },
      { id: uIds.hodAcad,   firstName: "Prof. Mary",  lastName: "Wanjiku",        email: "hod.academic@clearcampus.ac.ke",                   password: await hash("Hod@1234"),        role: "hod",               isActive: true, isEmailVerified: true },
    ], { individualHooks: false }); // passwords already hashed above
    console.log("✅ Users seeded.");

    // ── Students ──────────────────────────────────────
    await Student.bulkCreate([
      { id: "s0000001-0000-0000-0000-000000000001", userId: uIds.student1, registrationNumber: "SCU/CS/2021/001", course: "Bachelor of Science in Computer Science",        faculty: "Faculty of Science and Technology",  academicDepartment: "Department of Computer Science",         yearOfStudy: 4, semester: "2", enrollmentDate: "2021-09-01", expectedGraduationDate: "2025-08-31", nationalId: "12345678", gender: "male",   dateOfBirth: "2000-05-15", clearanceStatus: "not_started", clearancePercentage: 0 },
      { id: "s0000002-0000-0000-0000-000000000002", userId: uIds.student2, registrationNumber: "SCU/BA/2021/042", course: "Bachelor of Arts in Business Administration", faculty: "Faculty of Business and Economics",   academicDepartment: "Department of Business Administration", yearOfStudy: 4, semester: "2", enrollmentDate: "2021-09-01", expectedGraduationDate: "2025-08-31", nationalId: "87654321", gender: "female", dateOfBirth: "2001-02-20", clearanceStatus: "not_started", clearancePercentage: 0 },
    ]);
    console.log("✅ Students seeded.");

    // ── Department Officers ───────────────────────────
    await DepartmentOfficer.bulkCreate([
      { id: uuidv4(), userId: uIds.offAcad,  departmentId: deptIds.academic,       isPrimary: false, isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.hodAcad,  departmentId: deptIds.academic,       isPrimary: true,  isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.offLib,   departmentId: deptIds.library,        isPrimary: true,  isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.offFin,   departmentId: deptIds.finance,        isPrimary: true,  isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.offIct,   departmentId: deptIds.ict,            isPrimary: true,  isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.offAccom, departmentId: deptIds.accommodation,  isPrimary: true,  isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.offSA,    departmentId: deptIds.studentAffairs, isPrimary: true,  isActive: true, assignedAt: new Date() },
      { id: uuidv4(), userId: uIds.offSport, departmentId: deptIds.sports,         isPrimary: true,  isActive: true, assignedAt: new Date() },
    ]);
    console.log("✅ Department officers seeded.");

    console.log("\n🎉 Database setup complete!");
    console.log("\n── Default Login Credentials ──────────────────────");
    console.log("Admin:      admin@clearcampus.ac.ke          / Admin@1234");
    console.log("Registrar:  registrar@clearcampus.ac.ke      / Registrar@1234");
    console.log("Student 1:  james.omondi@student.clearcampus.ac.ke / Student@1234");
    console.log("Student 2:  amina.hassan@student.clearcampus.ac.ke / Student@1234");
    console.log("Officer:    officer.academic@clearcampus.ac.ke     / Officer@1234");
    console.log("HOD:        hod.academic@clearcampus.ac.ke         / Hod@1234");
    console.log("────────────────────────────────────────────────────\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Database setup failed:", error);
    process.exit(1);
  }
}

setup();
