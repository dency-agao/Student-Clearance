import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { RefreshCw, ClipboardList, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { getPendingApprovals } from "../../services/clearance.service.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatDate } from "../../utils/formatters.js";

const STAT_CONFIG = [
  { key: "all",          label: "Total",        icon: ClipboardList, bg: "bg-[#F2E9DE]",  text: "text-[#A67C52]", filter: undefined },
  { key: "submitted",    label: "Submitted",    icon: Clock,         bg: "bg-[#DBEAFE]",  text: "text-[#1E40AF]", filter: "submitted" },
  { key: "under_review", label: "Under Review", icon: AlertCircle,   bg: "bg-[#FEF3C7]",  text: "text-[#92400E]", filter: "under_review" },
  { key: "approved",     label: "Approved",     icon: CheckCircle,   bg: "bg-[#D1FAE5]",  text: "text-[#065F46]", filter: "approved" },
  { key: "rejected",     label: "Rejected",     icon: XCircle,       bg: "bg-[#FEE2E2]",  text: "text-[#991B1B]", filter: "rejected" },
];

const OfficerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData]       = useState({ requests: [], meta: {} });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("");
  const [counts, setCounts]   = useState({});

  const fetchRequests = async (statusFilter) => {
    setLoading(true);
    try {
      const params = { limit: 50, ...(statusFilter ? { status: statusFilter } : {}) };
      const result = await getPendingApprovals(params);
      setData(result);
    } catch {
      toast.error("Failed to load clearance requests.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch counts for each status once on mount
  useEffect(() => {
    const fetchCounts = async () => {
      const statuses = ["submitted", "under_review", "approved", "rejected"];
      const all = await getPendingApprovals({ limit: 1 }).catch(() => ({ meta: { total: 0 } }));
      const results = { all: all?.meta?.total ?? 0 };
      await Promise.all(
        statuses.map(async (s) => {
          try {
            const r = await getPendingApprovals({ status: s, limit: 1 });
            results[s] = r?.meta?.total ?? 0;
          } catch { results[s] = 0; }
        })
      );
      setCounts(results);
    };
    fetchCounts();
    fetchRequests("");
  }, []);

  const handleFilterClick = (f) => {
    const next = filter === f ? "" : f;
    setFilter(next);
    fetchRequests(next);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="page-title">Officer Dashboard</h1>
            <p className="page-subtitle">Welcome, {user?.firstName}. Review and action clearance requests.</p>
          </div>
          <button onClick={() => fetchRequests(filter)} className="btn-secondary btn-sm gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {STAT_CONFIG.map(({ key, label, icon: Icon, bg, text, filter: f }) => (
            <button
              key={key}
              onClick={() => handleFilterClick(f || "")}
              className={`card py-4 text-left transition-all hover:shadow-md ${filter === (f || "") && f !== undefined ? "ring-2 ring-[#A67C52]" : ""}`}
            >
              <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${text}`} />
              </div>
              <p className="text-2xl font-bold text-[#3D3025]">{counts[f || "all"] ?? "—"}</p>
              <p className="text-xs text-[#887B6D] mt-0.5">{label}</p>
            </button>
          ))}
        </div>

        {/* Requests table */}
        <div className="card p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5D9CA] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#3D3025]">
              {filter ? `${filter.replace(/_/g, " ")} requests` : "All requests"}
            </h2>
            {filter && (
              <button onClick={() => { setFilter(""); fetchRequests(""); }} className="text-xs text-[#A67C52] hover:underline">
                Clear filter
              </button>
            )}
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : data.requests.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No requests found"
              description="There are no clearance requests matching this filter."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Reg. Number</th>
                    <th>Course</th>
                    <th>Department</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.requests.map((req) => (
                    <tr key={req.id}>
                      <td className="font-medium text-[#3D3025]">
                        {req.student?.user?.firstName} {req.student?.user?.lastName}
                      </td>
                      <td className="text-[#887B6D]">{req.student?.registrationNumber}</td>
                      <td className="text-[#887B6D] max-w-[180px] truncate">{req.student?.course}</td>
                      <td className="text-[#887B6D]">{req.department?.name}</td>
                      <td className="text-[#887B6D]">{formatDate(req.submittedAt)}</td>
                      <td><StatusBadge status={req.status} /></td>
                      <td>
                        <button
                          onClick={() => navigate(`/officer/requests/${req.id}`)}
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

export default OfficerDashboard;
