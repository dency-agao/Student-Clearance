import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { GraduationCap, ArrowLeft, Loader2, Mail } from "lucide-react";
import { forgotPassword } from "../../services/auth.service.js";

const ForgotPasswordPage = () => {
  const [email, setEmail]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devToken, setDevToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { toast.error("Please enter your email address."); return; }
    setLoading(true);
    try {
      const result = await forgotPassword(email);
      setSubmitted(true);
      if (result.data?.resetToken) setDevToken(result.data.resetToken);
      toast.success("Password reset instructions sent.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset email.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#F7F3ED" }}>
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 shadow-lg" style={{ backgroundColor: "#A67C52" }}>
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "#3D3025" }}>ClearCampus</h1>
        </div>

        <div className="card">
          {!submitted ? (
            <>
              <h2 className="text-xl font-semibold mb-2" style={{ color: "#3D3025" }}>Reset your password</h2>
              <p className="text-sm mb-6" style={{ color: "#887B6D" }}>
                Enter your registered email and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="form-label" htmlFor="email">Email address</label>
                  <input
                    id="email" type="email" required
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    className="form-input" placeholder="you@clearcampus.ac.ke"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : "Send reset link"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-4" style={{ backgroundColor: "#D1FAE5" }}>
                <Mail className="w-6 h-6" style={{ color: "#388E62" }} />
              </div>
              <h2 className="text-lg font-semibold mb-2" style={{ color: "#3D3025" }}>Check your email</h2>
              <p className="text-sm mb-4" style={{ color: "#887B6D" }}>
                If <strong>{email}</strong> is registered, you'll receive a reset link shortly.
              </p>
              {devToken && (
                <div className="p-3 rounded-lg text-xs text-left mb-4 border" style={{ backgroundColor: "#FEF3C7", borderColor: "#FDE68A" }}>
                  <p className="font-semibold mb-1" style={{ color: "#92400E" }}>Dev mode — reset token:</p>
                  <p className="break-all font-mono" style={{ color: "#3D3025" }}>{devToken}</p>
                  <Link to={`/reset-password?token=${devToken}`} className="hover:underline mt-2 block" style={{ color: "#A67C52" }}>
                    Click to reset password →
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="mt-4 pt-4" style={{ borderTop: "1px solid #E5D9CA" }}>
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm hover:underline" style={{ color: "#887B6D" }}>
              <ArrowLeft className="w-4 h-4" /> Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
