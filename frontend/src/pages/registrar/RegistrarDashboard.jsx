import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import {
  RefreshCw, Award, CheckCircle, Clock, Users, Loader2,
  TrendingUp, FileCheck, Search, ChevronLeft, ChevronRight,
  GraduationCap, AlertCircle,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Modal from "../../components/common/Modal.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../services/api.js";
import { formatDate, formatDateTime } from "../../utils/formatters.js";

// ── Stat card ─────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className="card py-5 flex flex-col gap-3">
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center"
      style={{ backgroundColor: bg }}
    >
      <Icon className="w-5 h-5" style={{ color }} />
    </div>
    <div>
      <p className="text-3xl font-bold leading-none" style={{ color: "#3D3025" }}>
        {value ?? <span className="text-xl text-[#887B6D]">—</span>}
      </p>
      <p className="text-sm mt-1" style={{ color: "#887B6D" }}>{label}</p>
    </div>
  </div>
);

// ── Filter pill ───────────────────────────────────────────
const FilterPill = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className="px-4 py-1.5 rounded-full text-xs font-medium border transition-all"
    style={{
      backgroundColor: active ? "#A67C52" : "#FFFFFF",
      color:           active ? "#FFFFFF" : "#887B6D",
      borderColor:     active ? "#A67C52" : "#E5D9CA",
    }}
  >
    {label}
  </button>
);

// ─────────────────────────────────────────────────────────
const RegistrarDashboard = () => {
  const { user }   = useAuth();
  const location   = useLocation();

  // Start on "in_progress" tab when arriving via /registrar/applications
  const initialFilter = location.pathname.includes("applications") ? "in_progress" : "completed";

  const [report, setReport]           = useState(null);
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [appFilter, setAppFilter]     = useState(initialFilter);
  const [search, setSearch]           = useState("");
  const [page, setPage]               = useState(1);
  const [meta, setMeta]               = useState({});
  const [finalizeModal, setFinalizeModal] = useState(null);
  const [viewModal, setViewModal]     = useState(null);
  const [remarks, setRemarks]         = useState("");
  const [finalizing, setFinalizing]   = useState(false);

  // ── Fetch institution report (stats) once ────────────
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await api.get("/reports/institution");
      setReport(data?.data || null);
    } catch {
      // stats failing shouldn't block the table
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // ── Fetch applications table ──────────────────────────
  const fetchApplications = useCallback(async (filter, pageNum) => {
    setAppsLoading(true);
    try {
      const params = { limit: 15, page: pageNum };
      if (filter) params.status = filter;
      const { data } = await api.get("/registrar/applications", { params });
      setApplications(data?.data?.applications || []);
      setMeta(data?.data?.meta || {});
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load applications.");
    } finally {
      setAppsLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchApplications(appFilter, page); }, [appFilter, page, fetchApplications]);

  const handleFilterChange = (f) => { setAppFilter(f); setPage(1); };

  const handleFinalize = async () => {
    if (!finalizeModal) return;
    setFinalizing(true);
    try {
      await api.post("/registrar/finalize", {
        applicationId: finalizeModal.id,
        remarks,
      });
      toast.success(`Clearance finalized. Certificate issued to ${finalizeModal.student?.user?.firstName}!`);
      setFinalizeModal(null);
      setRemarks("");
      fetchStats();
      fetchApplications(appFilter, page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Finalization failed.");
    } finally {
      setFinalizing(false);
    }
  };

  const summary    = report?.summary       || {};
  const deptStats  = report?.departmentStats || [];
  const acYear     = report?.academicYear   || "";

  const FILTERS = [
    { key: "in_progress", label: "In Progress" },
    { key: "completed",   label: "Completed — Ready to Finalize" },
    { key: "finalized",   label: "Finalized" },
    { key: "",            label: "All" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto">

        {/* ── Header ───────────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="page-title">Registrar Dashboard</h1>
            <p className="page-subtitle">
              Welcome, {user?.firstName}.
              {acYear && <span className="ml-1 font-medium" style={{ color: "#A67C52" }}>Academic Year: {acYear}</span>}
            </p>
          </div>
          <button
            onClick={() => { fetchStats(); fetchApplications(appFilter, page); }}
            className="btn-secondary btn-sm gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* ── Stats grid ───────────────────────────────── */}
        {statsLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0,1,2,3].map((i) => (
              <div key={i} className="card py-5 animate-pulse">
                <div className="w-11 h-11 rounded-xl mb-3" style={{ backgroundColor: "#E5D9CA" }} />
                <div className="h-8 w-16 rounded mb-2" style={{ backgroundColor: "#E5D9CA" }} />
                <div className="h-4 w-24 rounded"       style={{ backgroundColor: "#E5D9CA" }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Users}      label="Total Applications"           value={summary.totalApplications} color="#A67C52" bg="#F2E9DE" />
            <StatCard icon={Clock}      label="In Progress"                  value={summary.inProgress}        color="#D49A36" bg="#FEF3C7" />
            <StatCard icon={CheckCircle} label="Completed (Awaiting Finalize)" value={summary.completed}      color="#388E62" bg="#D1FAE5" />
            <StatCard icon={Award}      label="Finalized & Certified"        value={summary.finalized}         color="#3B82F6" bg="#DBEAFE" />
          </div>
        )}

        {/* ── Department performance ────────────────────── */}
        {deptStats.length > 0 && (
          <div className="card">
            <h3 className="section-title">Departmental Clearance Rates</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
              {deptStats.map((dept) => (
                <div key={dept.code}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium truncate pr-2" style={{ color: "#3D3025" }}>
                      {dept.department}
                    </span>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: dept.approvalRate >= 80 ? "#D1FAE5" : dept.approvalRate >= 50 ? "#FEF3C7" : "#FEE2E2",
                        color:           dept.approvalRate >= 80 ? "#065F46" : dept.approvalRate >= 50 ? "#92400E" : "#991B1B",
                      }}
                    >
                      {dept.approvalRate}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "#E5D9CA" }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${dept.approvalRate}%`,
                        backgroundColor: dept.approvalRate >= 80 ? "#388E62" : dept.approvalRate >= 50 ? "#D49A36" : "#C65B50",
                      }}
                    />
                  </div>
                  <div className="flex gap-3 mt-1 text-xs" style={{ color: "#887B6D" }}>
                    <span>{dept.total} total</span>
                    <span style={{ color: "#388E62" }}>{dept.approved} approved</span>
                    <span style={{ color: "#D49A36" }}>{dept.pending} pending</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Applications table ────────────────────────── */}
        <div className="card p-0 overflow-hidden">

          {/* Table header + filters */}
          <div
            className="px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderColor: "#E5D9CA" }}
          >
            <h2 className="text-base font-semibold shrink-0" style={{ color: "#3D3025" }}>
              Student Applications
              {meta.total != null && (
                <span
                  className="ml-2 text-xs font-normal px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: "#F2E9DE", color: "#A67C52" }}
                >
                  {meta.total}
                </span>
              )}
            </h2>
            <div className="flex gap-2 flex-wrap">
              {FILTERS.map(({ key, label }) => (
                <FilterPill
                  key={key}
                  label={label}
                  active={appFilter === key}
                  onClick={() => handleFilterChange(key)}
                />
              ))}
            </div>
          </div>

          {/* Table body */}
          {appsLoading ? (
            <LoadingSpinner />
          ) : applications.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title={`No ${appFilter ? appFilter.replace(/_/g, " ") : ""} applications`}
              description={
                appFilter === "completed"
                  ? "No students have completed all departmental clearances yet."
                  : appFilter === "finalized"
                  ? "No clearances have been finalized yet."
                  : "No applications match this filter."
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Reg. Number</th>
                      <th>Course / Programme</th>
                      <th>Academic Year</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Last Updated</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => {
                      const pct = Math.round(parseFloat(app.completionPercentage) || 0);
                      return (
                        <tr key={app.id}>
                          <td>
                            <p className="font-semibold text-sm" style={{ color: "#3D3025" }}>
                              {app.student?.user?.firstName} {app.student?.user?.lastName}
                            </p>
                            <p className="text-xs" style={{ color: "#887B6D" }}>
                              {app.student?.user?.email}
                            </p>
                          </td>
                          <td style={{ color: "#887B6D" }} className="text-sm">
                            {app.student?.registrationNumber}
                          </td>
                          <td
                            className="max-w-[200px] text-sm"
                            style={{ color: "#887B6D" }}
                          >
                            <p className="truncate">{app.student?.course}</p>
                          </td>
                          <td className="text-sm" style={{ color: "#887B6D" }}>
                            {app.academicYear?.name || "—"}
                          </td>
                          <td>
                            <div className="flex items-center gap-2 min-w-[80px]">
                              <div
                                className="flex-1 h-1.5 rounded-full overflow-hidden"
                                style={{ backgroundColor: "#E5D9CA" }}
                              >
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: pct === 100 ? "#388E62" : pct >= 60 ? "#D49A36" : "#C65B50",
                                  }}
                                />
                              </div>
                              <span className="text-xs font-bold shrink-0" style={{ color: "#3D3025" }}>
                                {pct}%
                              </span>
                            </div>
                          </td>
                          <td><StatusBadge status={app.status} /></td>
                          <td className="text-xs" style={{ color: "#887B6D" }}>
                            {formatDate(app.updatedAt)}
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setViewModal(app)}
                                className="btn-secondary btn-sm"
                              >
                                View
                              </button>
                              {app.status === "completed" && (
                                <button
                                  onClick={() => setFinalizeModal(app)}
                                  className="btn-primary btn-sm gap-1"
                                >
                                  <Award className="w-3.5 h-3.5" /> Finalize
                                </button>
                              )}
                              {app.status === "finalized" && (
                                <span
                                  className="text-xs font-medium flex items-center gap-1"
                                  style={{ color: "#388E62" }}
                                >
                                  <CheckCircle className="w-3.5 h-3.5" /> Done
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div
                  className="px-6 py-4 border-t flex items-center justify-between"
                  style={{ borderColor: "#E5D9CA" }}
                >
                  <p className="text-sm" style={{ color: "#887B6D" }}>
                    Page {meta.page} of {meta.totalPages} · {meta.total} total
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage((p) => p - 1)}
                      disabled={!meta.hasPrevPage}
                      className="btn-secondary btn-sm gap-1 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <button
                      onClick={() => setPage((p) => p + 1)}
                      disabled={!meta.hasNextPage}
                      className="btn-secondary btn-sm gap-1 disabled:opacity-40"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── View Application Modal ───────────────────────── */}
      <Modal
        open={!!viewModal}
        onClose={() => setViewModal(null)}
        title="Application Details"
        size="md"
        footer={
          <>
            {viewModal?.status === "completed" && (
              <button
                onClick={() => { setFinalizeModal(viewModal); setViewModal(null); }}
                className="btn-primary gap-1.5"
              >
                <Award className="w-4 h-4" /> Finalize
              </button>
            )}
            <button onClick={() => setViewModal(null)} className="btn-secondary">Close</button>
          </>
        }
      >
        {viewModal && (
          <div className="space-y-4">
            {/* Student info */}
            <div className="p-4 rounded-xl" style={{ backgroundColor: "#F7F3ED", border: "1px solid #E5D9CA" }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#887B6D" }}>
                Student
              </p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Name",            `${viewModal.student?.user?.firstName} ${viewModal.student?.user?.lastName}`],
                  ["Email",           viewModal.student?.user?.email],
                  ["Reg. Number",     viewModal.student?.registrationNumber],
                  ["Course",          viewModal.student?.course],
                  ["Academic Year",   viewModal.academicYear?.name || "—"],
                  ["Submitted",       formatDate(viewModal.submittedAt)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-medium" style={{ color: "#887B6D" }}>{label}</p>
                    <p className="font-semibold truncate" style={{ color: "#3D3025" }}>{value || "—"}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-sm font-medium" style={{ color: "#3D3025" }}>Clearance Progress</p>
                <span className="text-sm font-bold" style={{ color: "#A67C52" }}>
                  {Math.round(viewModal.completionPercentage || 0)}%
                </span>
              </div>
              <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: "#E5D9CA" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${viewModal.completionPercentage || 0}%`,
                    backgroundColor: viewModal.completionPercentage >= 100 ? "#388E62" : "#A67C52",
                  }}
                />
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium" style={{ color: "#3D3025" }}>Status</p>
              <StatusBadge status={viewModal.status} />
            </div>

            {/* Registrar remarks if any */}
            {viewModal.registrarRemarks && (
              <div className="p-3 rounded-lg" style={{ backgroundColor: "#F2E9DE" }}>
                <p className="text-xs font-medium mb-1" style={{ color: "#887B6D" }}>Registrar Remarks</p>
                <p className="text-sm" style={{ color: "#3D3025" }}>{viewModal.registrarRemarks}</p>
              </div>
            )}

            {/* Warning if not complete */}
            {viewModal.status === "in_progress" && (
              <div
                className="flex items-start gap-2 p-3 rounded-lg"
                style={{ backgroundColor: "#FEF3C7", border: "1px solid #FDE68A" }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#D49A36" }} />
                <p className="text-xs" style={{ color: "#92400E" }}>
                  This student has not completed all mandatory departmental clearances yet. The Finalize button will appear once clearance reaches 100%.
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Finalize Clearance Modal ─────────────────────── */}
      <Modal
        open={!!finalizeModal}
        onClose={() => { setFinalizeModal(null); setRemarks(""); }}
        title="Finalize Clearance"
        size="sm"
        footer={
          <>
            <button
              onClick={() => { setFinalizeModal(null); setRemarks(""); }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button onClick={handleFinalize} disabled={finalizing} className="btn-primary">
              {finalizing
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Finalizing…</>
                : <><Award className="w-4 h-4" /> Confirm & Issue Certificate</>}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Student info summary */}
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ backgroundColor: "#F7F3ED", border: "1px solid #E5D9CA" }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0"
              style={{ backgroundColor: "#A67C52" }}
            >
              {finalizeModal?.student?.user?.firstName?.[0]}
              {finalizeModal?.student?.user?.lastName?.[0]}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "#3D3025" }}>
                {finalizeModal?.student?.user?.firstName} {finalizeModal?.student?.user?.lastName}
              </p>
              <p className="text-xs" style={{ color: "#887B6D" }}>
                {finalizeModal?.student?.registrationNumber} · {finalizeModal?.student?.course}
              </p>
            </div>
          </div>

          <p className="text-sm" style={{ color: "#887B6D" }}>
            Finalizing this clearance will generate a signed PDF certificate and notify the student. This action cannot be undone.
          </p>

          <div>
            <label className="form-label">Registrar Remarks (optional)</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="form-input resize-none"
              placeholder="Any final remarks for the student's certificate…"
            />
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default RegistrarDashboard;
