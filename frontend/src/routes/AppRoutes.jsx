import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Auth pages
import LoginPage          from "../pages/auth/LoginPage.jsx";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage  from "../pages/auth/ResetPasswordPage.jsx";

// Student pages
import StudentDashboard       from "../pages/student/StudentDashboard.jsx";
import DepartmentClearancePage from "../pages/student/DepartmentClearancePage.jsx";
import StudentProfilePage     from "../pages/student/StudentProfilePage.jsx";
import CertificatePage        from "../pages/student/CertificatePage.jsx";
import NotificationsPage      from "../pages/student/NotificationsPage.jsx";

// Officer pages
import OfficerDashboard    from "../pages/officer/OfficerDashboard.jsx";
import OfficerRequestDetail from "../pages/officer/OfficerRequestDetail.jsx";

// HOD pages
import HodDashboard from "../pages/hod/HodDashboard.jsx";

// Registrar pages
import RegistrarDashboard from "../pages/registrar/RegistrarDashboard.jsx";

// Admin pages
import AdminDashboard       from "../pages/admin/AdminDashboard.jsx";
import AdminUsersPage       from "../pages/admin/AdminUsersPage.jsx";
import AdminDepartmentsPage from "../pages/admin/AdminDepartmentsPage.jsx";
import AdminAuditLogsPage   from "../pages/admin/AdminAuditLogsPage.jsx";

// Public
import CertificateVerifyPage from "../pages/CertificateVerifyPage.jsx";

// Layout guards
import ProtectedRoute from "../components/layout/ProtectedRoute.jsx";
import RoleRoute      from "../components/layout/RoleRoute.jsx";

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login"           element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password"  element={<ResetPasswordPage />} />
      <Route path="/verify/:code"    element={<CertificateVerifyPage />} />

      {/* Root redirect */}
      <Route
        path="/"
        element={
          user
            ? <Navigate to={getDashboardByRole(user.role)} replace />
            : <Navigate to="/login" replace />
        }
      />

      {/* Student */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowed={["student"]} />}>
          <Route path="/student/dashboard"             element={<StudentDashboard />} />
          <Route path="/student/departments/:deptId"   element={<DepartmentClearancePage />} />
          <Route path="/student/profile"               element={<StudentProfilePage />} />
          <Route path="/student/certificate"           element={<CertificatePage />} />
          <Route path="/student/notifications"         element={<NotificationsPage />} />
        </Route>
      </Route>

      {/* Officer */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowed={["department_officer"]} />}>
          <Route path="/officer/dashboard"       element={<OfficerDashboard />} />
          <Route path="/officer/requests/:id"    element={<OfficerRequestDetail />} />
        </Route>
      </Route>

      {/* HOD */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowed={["hod"]} />}>
          <Route path="/hod/dashboard"       element={<HodDashboard />} />
          <Route path="/hod/requests/:id"    element={<OfficerRequestDetail />} />
        </Route>
      </Route>

      {/* Registrar */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowed={["registrar"]} />}>
          <Route path="/registrar/dashboard"     element={<RegistrarDashboard />} />
          <Route path="/registrar/applications"  element={<RegistrarDashboard />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowed={["admin"]} />}>
          <Route path="/admin/dashboard"    element={<AdminDashboard />} />
          <Route path="/admin/users"        element={<AdminUsersPage />} />
          <Route path="/admin/departments"  element={<AdminDepartmentsPage />} />
          <Route path="/admin/audit-logs"   element={<AdminAuditLogsPage />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const getDashboardByRole = (role) => {
  const map = {
    student:            "/student/dashboard",
    department_officer: "/officer/dashboard",
    hod:                "/hod/dashboard",
    registrar:          "/registrar/dashboard",
    admin:              "/admin/dashboard",
  };
  return map[role] || "/login";
};

export default AppRoutes;
