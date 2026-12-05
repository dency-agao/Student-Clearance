import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RefreshCw, FileText, Search, Filter } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import api from "../../services/api.js";
import { formatDateTime } from "../../utils/formatters.js";

const STATUS_STYLES = {
  success: "bg-[#D1FAE5] text-[#065F46]",
  failure: "bg-[#FEE2E2] text-[#991B1B]",
  warning: "bg-[#FEF3C7] text-[#92400E]",
};

const AdminAuditLogsPage = () => {
  const [logs, setLogs]       = useState([]);
  const [meta, setMeta]       = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchLogs = async (p = 1, actionSearch = search, status = statusFilter) => {
    setLoading(true);
    try {
      const params = {
        page: p,
        limit: 25,
        ...(actionSearch ? { action: actionSearch } : {}),
        ...(status ? { status } : {}),
      };
      const { data } = await api.get("/admin/audit-logs", { params });
      setLogs(data.data.logs || []);
      setMeta(data.data.meta || {});
    } catch {
      toast.error("Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(1); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchLogs(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchLogs(newPage);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="page-title">Audit Logs</h1>
            <p className="page-subtitle">
              {meta.total ?? 0} total log entr{meta.total === 1 ? "y" : "ies"} recorded
            </p>
          </div>
          <button onClick={() => fetchLogs(page)} className="btn-secondary btn-sm gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#887B6D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by action (e.g. user.login, clearance.approve)…"
                className="form-input pl-9"
              />
            </div>
            <button type="submit" className="btn-primary btn-sm">Search</button>
          </form>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); fetchLogs(1, search, e.target.value); }}
            className="form-input w-auto"
          >
            <option value="">All Statuses</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
            <option value="warning">Warning</option>
          </select>
        </div>

        {/* Table */}
        <div className="card p-0 overflow-hidden">
          {loading ? (
            <LoadingSpinner />
          ) : logs.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No audit logs found"
              description="No activity has been recorded matching your search."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Description</th>
                      <th>Entity</th>
                      <th>IP Address</th>
                      <th>Status</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <span className="text-xs font-mono bg-[#F2E9DE] text-[#A67C52] px-2 py-0.5 rounded whitespace-nowrap">
                            {log.action}
                          </span>
                        </td>
                        <td className="text-[#887B6D] max-w-[260px]">
                          <p className="truncate">{log.description || "—"}</p>
                        </td>
                        <td className="text-[#887B6D] text-xs">
                          {log.entityType ? (
                            <span>
                              <span className="font-medium">{log.entityType}</span>
                              {log.entityId && (
                                <span className="block font-mono opacity-60 truncate max-w-[120px]">
                                  {log.entityId.substring(0, 8)}…
                                </span>
                              )}
                            </span>
                          ) : "—"}
                        </td>
                        <td className="text-[#887B6D] font-mono text-xs">{log.ipAddress || "—"}</td>
                        <td>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[log.status] || STATUS_STYLES.success}`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="text-[#887B6D] text-xs whitespace-nowrap">
                          {formatDateTime(log.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-[#E5D9CA] flex items-center justify-between">
                  <p className="text-sm text-[#887B6D]">
                    Page {meta.page} of {meta.totalPages} · {meta.total} total
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePageChange(page - 1)}
                      disabled={!meta.hasPrevPage}
                      className="btn-secondary btn-sm disabled:opacity-40"
                    >
                      ← Previous
                    </button>
                    <button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={!meta.hasNextPage}
                      className="btn-secondary btn-sm disabled:opacity-40"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAuditLogsPage;
