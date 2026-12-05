import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { GraduationCap, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const DEV_ACCOUNTS = [
  { role: "Admin",      email: "admin@clearcampus.ac.ke",                          password: "Admin@1234"      },
  { role: "Registrar",  email: "registrar@clearcampus.ac.ke",                      password: "Registrar@2024"  },
  { role: "Student",    email: "james.omondi@student.clearcampus.ac.ke",           password: "Student@1234"    },
  { role: "Officer",    email: "officer.academic@clearcampus.ac.ke",               password: "Officer@1234"    },
  { role: "HOD",        email: "hod.academic@clearcampus.ac.ke",                   password: "Hod@1234"        },
];

const LoginPage = () => {
  const [form, setForm]               = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]         = useState(false);
  const { login, getDashboardRoute }  = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate(getDashboardRoute(user.role), { replace: true });
    } catch (err) {
      const msg = !err.response
        ? "Cannot reach the server. Make sure the backend is running on port 5000."
        : err.response?.data?.message || "Login failed. Please check your credentials.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Fill the form fields with one click and submit
  const quickLogin = async (email, password) => {
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate(getDashboardRoute(user.role), { replace: true });
    } catch (err) {
      const msg = !err.response
        ? "Cannot reach the server. Make sure the backend is running on port 5000."
        : err.response?.data?.message || "Quick login failed.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#F7F3ED" }}>
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 shadow-lg"
            style={{ backgroundColor: "#A67C52" }}
          >
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "#3D3025" }}>ClearCampus</h1>
          <p className="mt-1 text-sm" style={{ color: "#887B6D" }}>
            Student Clearance Management System
          </p>
        </div>

        {/* Login card */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-6" style={{ color: "#3D3025" }}>
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email"
                autoComplete="email" required
                value={form.email} onChange={handleChange}
                className="form-input"
                placeholder="you@clearcampus.ac.ke"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="form-label mb-0" htmlFor="password">Password</label>
                <Link to="/forgot-password" className="text-xs hover:underline" style={{ color: "#A67C52" }}>
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password" name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password" required
                  value={form.password} onChange={handleChange}
                  className="form-input pr-10"
                  placeholder="Enter your password"
                />
                <button
                  type="button" tabIndex={-1}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#887B6D" }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full btn-lg">
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                : "Sign in"}
            </button>
          </form>
        </div>

        {/* Dev quick-login panel */}
        <div
          className="mt-4 p-4 rounded-xl border"
          style={{ backgroundColor: "#F7F3ED", borderColor: "#E5D9CA" }}
        >
          <p className="text-xs font-semibold mb-3" style={{ color: "#3D3025" }}>
            Development — click any role to log in instantly:
          </p>
          <div className="grid grid-cols-1 gap-2">
            {DEV_ACCOUNTS.map(({ role, email, password }) => (
              <button
                key={role}
                type="button"
                disabled={loading}
                onClick={() => quickLogin(email, password)}
                className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-left transition-colors disabled:opacity-50"
                style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5D9CA" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#EDE2D3")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#FFFFFF")}
              >
                <span className="font-semibold text-xs" style={{ color: "#A67C52", minWidth: "70px" }}>
                  {role}
                </span>
                <span className="text-xs truncate flex-1 mx-2" style={{ color: "#887B6D" }}>
                  {email}
                </span>
                <span
                  className="text-xs font-mono shrink-0 px-2 py-0.5 rounded"
                  style={{ backgroundColor: "#F2E9DE", color: "#3D3025" }}
                >
                  {password}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
