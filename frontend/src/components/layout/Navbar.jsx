import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Menu, ChevronDown, User, LogOut, KeyRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import useNotifications from "../../hooks/useNotifications.js";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { unreadCount }  = useNotifications();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate    = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const getProfilePath = () => {
    const slugs = {
      student:            "/student/profile",
      department_officer: "/officer/profile",
      hod:                "/hod/profile",
      registrar:          "/registrar/profile",
      admin:              "/admin/profile",
    };
    return slugs[user?.role] || "/";
  };

  const getNotifPath = () =>
    user?.role === "student" ? "/student/notifications" : "#";

  return (
    <header
      className="h-16 flex items-center justify-between px-4 md:px-6 shrink-0"
      style={{
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #E5D9CA",
        boxShadow: "0 1px 3px rgba(61,48,37,0.06)",
      }}
    >
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg transition-colors"
        style={{ color: "#887B6D" }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F7F3ED")}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
        aria-label="Toggle sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="hidden lg:block" />

      {/* Right side */}
      <div className="flex items-center gap-1">

        {/* Notification bell */}
        <button
          onClick={() => navigate(getNotifPath())}
          className="relative p-2 rounded-lg transition-colors"
          style={{ color: "#887B6D" }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F7F3ED")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span
              className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-0.5 text-white text-[10px] font-bold rounded-full"
              style={{ backgroundColor: "#C65B50" }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* User dropdown trigger */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F7F3ED")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
              style={{ backgroundColor: "#A67C52" }}
            >
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <span
              className="hidden md:block text-sm font-medium max-w-[120px] truncate"
              style={{ color: "#3D3025" }}
            >
              {user?.firstName}
            </span>
            <ChevronDown className="w-4 h-4" style={{ color: "#887B6D" }} />
          </button>

          {/* Dropdown panel */}
          {dropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-52 rounded-xl z-50 py-1.5"
              style={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5D9CA",
                boxShadow: "0 4px 12px rgba(61,48,37,0.12)",
              }}
            >
              {/* User info */}
              <div className="px-3 py-2" style={{ borderBottom: "1px solid #E5D9CA" }}>
                <p className="text-sm font-semibold truncate" style={{ color: "#3D3025" }}>
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs truncate" style={{ color: "#887B6D" }}>{user?.email}</p>
                <p className="text-xs capitalize mt-0.5" style={{ color: "#A67C52" }}>
                  {user?.role?.replace(/_/g, " ")}
                </p>
              </div>

              {/* Menu items */}
              {[
                { icon: User,     label: "My Profile",       onClick: () => { navigate(getProfilePath()); setDropdownOpen(false); } },
                { icon: KeyRound, label: "Change Password",  onClick: () => { navigate("/change-password"); setDropdownOpen(false); } },
              ].map(({ icon: Icon, label, onClick }) => (
                <button
                  key={label}
                  onClick={onClick}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors"
                  style={{ color: "#3D3025" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F7F3ED")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <Icon className="w-4 h-4" style={{ color: "#887B6D" }} />
                  {label}
                </button>
              ))}

              <div style={{ borderTop: "1px solid #E5D9CA", margin: "4px 0" }} />

              <button
                onClick={() => { logout(); setDropdownOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors"
                style={{ color: "#C65B50" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FEE2E2")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <LogOut className="w-4 h-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
