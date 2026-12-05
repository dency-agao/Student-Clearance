import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  GraduationCap, LayoutDashboard, BookOpen, Landmark, Monitor,
  Home, Users, Trophy, Bell, FileText, User, LogOut, X,
  Shield, ClipboardList, Building2, Award, Settings,
  ClipboardCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import useNotifications from "../../hooks/useNotifications.js";
import api from "../../services/api.js";
import clsx from "../../utils/clsx.js";

// Icon map — matches icon string stored in DB
const ICON_MAP = {
  GraduationCap, BookOpen, Landmark, Monitor,
  Home, Users, Trophy, Building2, Shield, FileText,
};
const resolveIcon = (name) => ICON_MAP[name] || Building2;

// ── Static nav definitions ────────────────────────────────
const adminNav = [
  { label: "Dashboard",   path: "/admin/dashboard",   icon: LayoutDashboard },
  { label: "Users",       path: "/admin/users",        icon: Users },
  { label: "Departments", path: "/admin/departments",  icon: Building2 },
  { label: "Audit Logs",  path: "/admin/audit-logs",   icon: FileText },
];

const registrarNav = [
  { label: "Dashboard",    path: "/registrar/dashboard",    icon: LayoutDashboard },
  { label: "Applications", path: "/registrar/applications", icon: ClipboardList },
];

// ── Main Sidebar Component ────────────────────────────────
const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const { unreadCount }  = useNotifications();
  const [departments, setDepartments]       = useState([]);
  const [officerDepts, setOfficerDepts]     = useState([]);
  const [deptLoading, setDeptLoading]       = useState(false);

  const role = user?.role || "student";

  // ── Load data based on role ───────────────────────────
  useEffect(() => {
    if (role === "student") {
      setDeptLoading(true);
      api.get("/departments")
        .then((res) => setDepartments(res.data?.data?.departments || []))
        .catch(() => {})
        .finally(() => setDeptLoading(false));
    }

    if (role === "department_officer" || role === "hod") {
      api.get("/auth/me")
        .then((res) => {
          const profile = res.data?.data?.user?.profile;
          if (Array.isArray(profile)) {
            setOfficerDepts(profile.map((p) => p.department).filter(Boolean));
          }
        })
        .catch(() => {});
    }
  }, [role]);

  // ── Build nav arrays per role ─────────────────────────
  let mainNav   = [];
  let bottomNav = [];

  if (role === "student") {
    mainNav = [
      { label: "Overview", path: "/student/dashboard", icon: LayoutDashboard },
      ...departments.map((d) => ({
        label: d.name,
        path:  `/student/departments/${d.id}`,
        icon:  resolveIcon(d.icon),
      })),
    ];
    bottomNav = [
      { label: "Notifications",    path: "/student/notifications",  icon: Bell,        badge: true },
      { label: "My Documents",     path: "/student/certificate",    icon: Award },
      { label: "My Profile",       path: "/student/profile",        icon: User },
    ];
  }

  else if (role === "department_officer") {
    mainNav = [
      { label: "Dashboard", path: "/officer/dashboard", icon: LayoutDashboard },
    ];
    bottomNav = [
      { label: "My Profile", path: "/officer/profile", icon: User },
    ];
  }

  else if (role === "hod") {
    mainNav = [
      { label: "Dashboard", path: "/hod/dashboard", icon: LayoutDashboard },
    ];
    bottomNav = [
      { label: "My Profile", path: "/hod/profile", icon: User },
    ];
  }

  else if (role === "registrar") {
    mainNav   = registrarNav;
    bottomNav = [{ label: "My Profile", path: "/registrar/profile", icon: User }];
  }

  else if (role === "admin") {
    mainNav   = adminNav;
    bottomNav = [{ label: "My Profile", path: "/admin/profile", icon: User }];
  }

  // ── NavItem component ─────────────────────────────────
  const NavItem = ({ item }) => {
    const Icon = item.icon;
    return (
      <NavLink
        to={item.path}
        onClick={onClose}
        end={item.path.includes("?") ? false : undefined}
        className={({ isActive }) =>
          clsx(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
            isActive
              ? "bg-[#A67C52] text-white shadow-sm"
              : "text-[#3D3025] hover:bg-[#E5D9CA] hover:text-[#A67C52]"
          )
        }
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="flex-1 truncate">{item.label}</span>
        {item.badge && unreadCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-[#C65B50] text-white text-[10px] font-bold rounded-full">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </NavLink>
    );
  };

  // ── Render ────────────────────────────────────────────
  return (
    <aside
      className={clsx(
        "fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col border-r transition-transform duration-200",
        "bg-[#EDE2D3] border-[#E5D9CA]",
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-[#E5D9CA]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#A67C52] rounded-lg flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-[#3D3025] text-base leading-tight">ClearCampus</span>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded hover:bg-[#E5D9CA] text-[#887B6D]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User pill */}
      <div className="px-3 py-3 border-b border-[#E5D9CA]">
        <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/60">
          <div className="w-8 h-8 rounded-full bg-[#A67C52] flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#3D3025] truncate leading-tight">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-[#887B6D] capitalize leading-tight">
              {role.replace(/_/g, " ")}
            </p>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* Loading state for student departments */}
        {role === "student" && deptLoading && mainNav.length <= 1 && (
          <p className="text-xs text-[#887B6D] px-3 py-2 animate-pulse">
            Loading departments…
          </p>
        )}

        {mainNav.map((item) => <NavItem key={item.path} item={item} />)}

        {/* Officer / HOD department sub-section */}
        {(role === "department_officer" || role === "hod") && officerDepts.length > 0 && (
          <>
            <div className="pt-3 pb-1">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#887B6D] px-3">
                My Departments
              </p>
            </div>
            {officerDepts.map((d) => (
              <NavItem
                key={d.id}
                item={{
                  label: d.name,
                  path:  role === "hod" ? `/hod/dashboard` : `/officer/dashboard`,
                  icon:  resolveIcon(d.icon),
                }}
              />
            ))}
          </>
        )}
      </nav>

      {/* Bottom navigation + logout */}
      <div className="px-3 pb-3 pt-3 space-y-0.5 border-t border-[#E5D9CA]">
        {bottomNav.map((item) => <NavItem key={item.path} item={item} />)}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#C65B50] hover:bg-[#FEE2E2]/60 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
