import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as authService from "../services/auth.service.js";

const AuthContext = createContext(null);

const DASHBOARD_ROUTES = {
  student:            "/student/dashboard",
  department_officer: "/officer/dashboard",
  hod:                "/hod/dashboard",
  registrar:          "/registrar/dashboard",
  admin:              "/admin/dashboard",
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // ── Restore session from localStorage on mount ────────
  useEffect(() => {
    const restoreSession = async () => {
      const token      = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        setLoading(false);
        return;
      }

      // Optimistically set user so the UI doesn't flash
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // Corrupted stored user — wipe and bail
        clearSession();
        setLoading(false);
        return;
      }

      // Validate the token with the server
      try {
        const freshUser = await authService.getMe();
        setUser(freshUser);
        localStorage.setItem("user", JSON.stringify(freshUser));
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401) {
          // Token expired — wipe silently, redirect to login
          clearSession();
        }
        // If the server is unreachable (no response), keep the cached user
        // so the user sees something, and individual API calls will show errors
      }

      setLoading(false);
    };

    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await authService.login(email, password);
    localStorage.setItem("accessToken",  result.accessToken);
    localStorage.setItem("refreshToken", result.refreshToken);
    localStorage.setItem("user",         JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore — always clear locally
    } finally {
      clearSession();
      navigate("/login", { replace: true });
      toast.success("You have been logged out.");
    }
  }, [navigate]);

  const clearSession = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setUser(null);
  };

  const refreshUser = useCallback(async () => {
    try {
      const freshUser = await authService.getMe();
      setUser(freshUser);
      localStorage.setItem("user", JSON.stringify(freshUser));
      return freshUser;
    } catch {
      return null;
    }
  }, []);

  const getDashboardRoute = useCallback(
    (role) => DASHBOARD_ROUTES[role] || "/login",
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshUser,
        getDashboardRoute,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
