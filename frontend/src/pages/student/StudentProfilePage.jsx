import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../services/api.js";

const Field = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium" style={{ color: "#887B6D" }}>{label}</p>
    <p className="font-medium mt-0.5" style={{ color: "#3D3025" }}>{value || "—"}</p>
  </div>
);

const StudentProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [form, setForm]       = useState({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get("/students/profile");
        const s = data.data.student;
        setProfile(s);
        setForm({
          firstName:   s.user.firstName   || "",
          lastName:    s.user.lastName    || "",
          phoneNumber: s.user.phoneNumber || "",
          address:     s.address         || "",
        });
      } catch { toast.error("Failed to load profile."); }
      finally  { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/students/profile", form);
      await refreshUser();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile.");
    } finally { setSaving(false); }
  };

  if (loading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">View and update your personal information.</p>
        </div>

        {/* Avatar card */}
        <div className="card flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shrink-0"
            style={{ backgroundColor: "#A67C52" }}
          >
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <p className="font-semibold text-lg" style={{ color: "#3D3025" }}>
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-sm" style={{ color: "#887B6D" }}>{profile?.registrationNumber}</p>
            <p className="text-sm" style={{ color: "#887B6D" }}>{profile?.course}</p>
          </div>
        </div>

        {/* Academic info (read-only) */}
        <div className="card">
          <h3 className="section-title">Academic Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <Field label="Registration Number" value={profile?.registrationNumber} />
            <Field label="Course / Programme"  value={profile?.course} />
            <Field label="Faculty"             value={profile?.faculty} />
            <Field label="Department"          value={profile?.academicDepartment} />
            <Field label="Year of Study"       value={profile?.yearOfStudy ? `Year ${profile.yearOfStudy}` : null} />
            <Field label="Email"               value={user?.email} />
          </div>
        </div>

        {/* Editable personal info */}
        <div className="card">
          <h3 className="section-title">Personal Information</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">First Name</label>
                <input
                  className="form-input"
                  value={form.firstName}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Last Name</label>
                <input
                  className="form-input"
                  value={form.lastName}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="form-label">Phone Number</label>
              <input
                className="form-input"
                value={form.phoneNumber}
                onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))}
                placeholder="+254..."
              />
            </div>
            <div>
              <label className="form-label">Address</label>
              <textarea
                rows={3}
                className="form-input resize-none"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                  : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfilePage;
