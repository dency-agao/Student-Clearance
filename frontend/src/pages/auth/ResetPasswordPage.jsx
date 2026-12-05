import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { GraduationCap, Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";
import { resetPassword } from "../../services/auth.service.js";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const [form, setForm]   = useState({ password: "", confirmPassword: "" });
  const [show, setShow]   = useState({ password: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [done, setDone]   = useState(false);
  const navigate = useNavigate();
  const token    = searchParams.get("token");

  useEffect(() => {
    if (!token) { toast.error("Invalid or missing reset token."); navigate("/forgot-password"); }
  }, [token, navigate]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error("Passwords do not match."); return; }
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      await resetPassword(token, form.password, form.confirmPassword);
      setDone(true);
      toast.success("Password reset successfully!");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset password.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#F7F3ED" }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 shadow-lg" style={{ backgroundColor: "#A67C52" }}>
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "#3D3025" }}>ClearCampus</h1>
        </div>

        <div className="card">
          {!done ? (
            <>
              <h2 className="text-xl font-semibold mb-6" style={{ color: "#3D3025" }}>Set new password</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  { field: "password",        label: "New password",          showKey: "password", placeholder: "Min. 8 characters" },
                  { field: "confirmPassword", label: "Confirm new password",  showKey: "confirm",  placeholder: "Repeat password" },
                ].map(({ field, label, showKey, placeholder }) => (
                  <div key={field}>
                    <label className="form-label" htmlFor={field}>{label}</label>
                    <div className="relative">
                      <input
                        id={field} name={field} required
                        type={show[showKey] ? "text" : "password"}
                        value={form[field]} onChange={handleChange}
                        className="form-input pr-10" placeholder={placeholder}
                      />
                      <button
                        type="button" tabIndex={-1}
                        onClick={() => setShow((s) => ({ ...s, [showKey]: !s[showKey] }))}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        style={{ color: "#887B6D" }}
                      >
                        {show[showKey] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Resetting…</> : "Reset password"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <CheckCircle className="w-12 h-12 mx-auto mb-3" style={{ color: "#388E62" }} />
              <h2 className="text-lg font-semibold mb-2" style={{ color: "#3D3025" }}>Password reset!</h2>
              <p className="text-sm" style={{ color: "#887B6D" }}>Redirecting to login…</p>
            </div>
          )}
          <div className="mt-4 pt-4" style={{ borderTop: "1px solid #E5D9CA" }}>
            <Link to="/login" className="text-sm hover:underline" style={{ color: "#887B6D" }}>← Back to login</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
