import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { RefreshCw, Users, Building2, GraduationCap, Award, FileText, TrendingUp } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../services/api.js";
import { formatDateTime } from "../../utils/formatters.js";

const StatCard = ({ icon: Icon, label, value, bg, text, onClick }) => (
  <button
    onClick={onClick}
    className={`card py-5 text-left w-full transition-shadow hover:shadow-md ${onClick ? "cursor-pointer" : "cursor-default"}`}
  >
    <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
      <Icon className={`w-5 h-5 ${text}`} />
    </div>
    <p className="text-3xl font-bold text-[#3D3025]">{value ?? "—"}</p>
    <p className="text-sm text-[#887B6D] mt-1">{label}</p>
  </button>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get("/admin/dashboard");
      setData(res.data);
    } catch {
      toast.error("Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const totals   = data?.totals   || {};
  const activity = data?.recentActivity || [];
  const byRole   = data?.usersByRole || [];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">System overview for {user?.firstName}.</p>
          </div>
          <button onClick={fetchData} className="btn-secondary btn-sm gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <StatCard icon={Users}       label="Total Users"        value={totals.totalUsers}         bg="bg-[#F2E9DE]" text="text-[#A67C52]" onClick={() => navigate("/admin/users")} />
              <StatCard icon={GraduationCap} label="Students"         value={totals.totalStudents}      bg="bg-[#DBEAFE]" text="text-[#3B82F6]" onClick={() => navigate("/admin/users")} />
              <StatCard icon={Building2}   label="Departments"        value={totals.totalDepartments}   bg="bg-[#F2E9DE]" text="text-[#A67C52]" onClick={() => navigate("/admin/departments")} />
              <StatCard icon={TrendingUp}  label="Applications"       value={totals.totalApplications}  bg="bg-[#FEF3C7]" text="text-[#D49A36]" />
              <StatCard icon={Award}       label="Finalized"          value={totals.finalized}           bg="bg-[#D1FAE5]" text="text-[#388E62]" />
              <StatCard icon={FileText}    label="Audit Logs"         value={totals.totalAuditLogs}     bg="bg-[#EDE9FE]" text="text-[#7C3AED]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Users by role */}
              <div className="card">
                <h3 className="section-title">Users by Role</h3>
                {byRole.length === 0 ? (
                  <p className="text-sm text-[#887B6D]">No data.</p>
                ) : (
                  <ul className="space-y-2">
                    {byRole.map((r) => (
                      <li key={r.role} className="flex items-center justify-between py-2 border-b border-[#E5D9CA] last:border-0">
                        <span className="text-sm font-medium text-[#3D3025] capitalize">
                          {r.role.replace(/_/g, " ")}
                        </span>
                        <span className="text-sm font-bold text-[#A67C52] bg-[#F2E9DE] px-2.5 py-0.5 rounded-full">
                          {r.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Quick links */}
              <div className="card">
                <h3 className="section-title">Quick Actions</h3>
                <div className="space-y-2">
                  {[
                    { label: "Manage Users",       desc: "Create, update, deactivate accounts",    path: "/admin/users",       icon: Users },
                    { label: "Manage Departments",  desc: "Configure departments and requirements", path: "/admin/departments", icon: Building2 },
                  ].map(({ label, desc, path, icon: Icon }) => (
                    <button
                      key={path}
                      onClick={() => navigate(path)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg bg-[#F7F3ED] hover:bg-[#EDE2D3] border border-[#E5D9CA] transition-colors text-left"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#A67C52]/10 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#A67C52]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#3D3025]">{label}</p>
                        <p className="text-xs text-[#887B6D]">{desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clearance funnel */}
            <div className="card">
              <h3 className="section-title">Clearance Pipeline</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "In Progress", value: totals.inProgress,  color: "#3B82F6" },
                  { label: "Completed",   value: totals.completed,   color: "#D49A36" },
                  { label: "Finalized",   value: totals.finalized,   color: "#388E62" },
                  { label: "Total",       value: totals.totalApplications, color: "#A67C52" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="p-4 rounded-xl bg-[#F7F3ED] border border-[#E5D9CA] text-center">
                    <p className="text-3xl font-bold" style={{ color }}>{value ?? 0}</p>
                    <p className="text-xs text-[#887B6D] mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent activity */}
            {activity.length > 0 && (
              <div className="card p-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E5D9CA]">
                  <h3 className="text-base font-semibold text-[#3D3025]">Recent Activity</h3>
                </div>
                <ul className="divide-y divide-[#E5D9CA]">
                  {activity.slice(0, 8).map((log) => (
                    <li key={log.id} className="px-6 py-3 flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-mono bg-[#F2E9DE] text-[#A67C52] px-2 py-0.5 rounded">
                          {log.action}
                        </span>
                        {log.description && (
                          <p className="text-sm text-[#887B6D] mt-1">{log.description}</p>
                        )}
                      </div>
                      <span className="text-xs text-[#887B6D] whitespace-nowrap shrink-0">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
