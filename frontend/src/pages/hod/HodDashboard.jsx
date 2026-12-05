import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { RefreshCw, ClipboardList, CheckCircle, XCircle, Clock, AlertCircle, BarChart2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { getPendingApprovals } from "../../services/clearance.service.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatDate } from "../../utils/formatters.js";
import api from "../../services/api.js";

const HodDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [report, setReport]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState("");

  const fetchData = async (statusFilter = "") => {
    setLoading(true);
    try {
      const [reqResult, reportResult] = await Promise.all([
        getPendingApprovals({ limit: 50, ...(statusFilter ? { status: statusFilter } : {}) }),
        api.get("/reports/department").catch(() => ({ data: { data: null } })),
      ]);
      setRequests(reqResult.requests || []);
      setReport(reportResult.data?.data || null);
    } catch {
      toast.error("Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleFilter = (f) => {
    const next = filter === f ? "" : f;
    setFilter(next);
    fetchData(next);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="page-title">HOD Dashboard</h1>
            <p className="page-subtitle">Welcome, {user?.firstName}. Monitor department clearance activity.</p>
          </div>
          <button onClick={() => fetchData(filter)} className="btn-secondary btn-sm gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Department report cards */}
        {report?.departments?.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.departments.map((dept) => (
              <div key={dept.code} className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-[#3D3025] text-sm">{dept.department}</h3>
                  <span className="text-xs font-bold text-[#A67C52] bg-[#F2E9DE] px-2 py-0.5 rounded-full">
                    {dept.approvalRate}% approval
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {[
                    ["Total",    dept.total,    "text-[#3D3025]"],
                    ["Approved", dept.approved, "text-[#388E62]"],
                    ["Pending",  dept.submitted + dept.underReview, "text-[#D49A36]"],
                    ["Rejected", dept.rejected, "text-[#C65B50]"],
                  ].map(([label, val, cls]) => (
                    <div key={label} className="p-2 rounded-lg bg-[#F7F3ED]">
                      <p className={`text-lg font-bold ${cls}`}>{val}</p>
                      <p className="text-[#887B6D]">{label}</p>
                    </div>
                  ))}
                </div>
                {/* Progress bar */}
                <div className="mt-3 h-1.5 bg-[#E5D9CA] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#388E62] rounded-full transition-all duration-500"
                    style={{ width: `${dept.approvalRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filter bar */}
        <div className="flex gap-2 flex-wrap">
          {["", "submitted", "under_review", "approved", "rejected", "more_info_required"].map((s) => (
            <button
              key={s || "all"}
              onClick={() => handleFilter(s)}
              className={`btn-sm rounded-full border transition-colors ${
                filter === s
                  ? "bg-[#A67C52] text-white border-[#A67C52]"
                  : "bg-white text-[#887B6D] border-[#E5D9CA] hover:border-[#A67C52] hover:text-[#A67C52]"
              }`}
            >
              {s ? s.replace(/_/g, " ") : "All"}
            </button>
          ))}
        </div>

        {/* Requests table */}
        <div className="card p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5D9CA]">
            <h2 className="text-base font-semibold text-[#3D3025]">
              Clearance Requests {filter && `— ${filter.replace(/_/g, " ")}`}
            </h2>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : requests.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No requests found" description="No requests match the current filter." />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Reg. Number</th>
                    <th>Department</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id}>
                      <td className="font-medium text-[#3D3025]">
                        {req.student?.user?.firstName} {req.student?.user?.lastName}
                      </td>
                      <td className="text-[#887B6D]">{req.student?.registrationNumber}</td>
                      <td className="text-[#887B6D]">{req.department?.name}</td>
                      <td className="text-[#887B6D]">{formatDate(req.submittedAt)}</td>
                      <td><StatusBadge status={req.status} /></td>
                      <td>
                        <button
                          onClick={() => navigate(`/hod/requests/${req.id}`)}
                          className="btn-primary btn-sm"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HodDashboard;
