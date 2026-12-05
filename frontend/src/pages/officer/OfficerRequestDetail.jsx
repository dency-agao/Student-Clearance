import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft, CheckCircle, XCircle, AlertCircle, FileText,
  Loader2, ChevronDown, ChevronUp, User, Download
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Modal from "../../components/common/Modal.jsx";
import {
  getApprovalDetail, approveRequest, rejectRequest, requestMoreInfo, markUnderReview,
} from "../../services/clearance.service.js";
import api from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatDate, formatDateTime, formatFileSize } from "../../utils/formatters.js";

const OfficerRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const backPath = location.pathname.startsWith("/hod") ? "/hod/dashboard" : "/officer/dashboard";

  const [request, setRequest]       = useState(null);
  const [documents, setDocuments]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [modal, setModal]           = useState(null); // "approve" | "reject" | "info"
  const [remarks, setRemarks]       = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const { request: req } = await getApprovalDetail(id);
      setRequest(req);
      const { data } = await api.get(`/documents/request/${req.id}`);
      setDocuments(data.data.documents || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load request.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDetail(); }, [id]);

  const handleMarkUnderReview = async () => {
    try {
      await markUnderReview(id);
      toast.success("Marked as under review.");
      fetchDetail();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleAction = async () => {
    if ((modal === "reject" || modal === "info") && remarks.trim().length < 10) {
      toast.error("Please provide a reason (at least 10 characters).");
      return;
    }
    setSubmitting(true);
    try {
      if (modal === "approve") {
        await approveRequest(id, remarks);
        toast.success("Clearance approved.");
      } else if (modal === "reject") {
        await rejectRequest(id, remarks);
        toast.success("Clearance rejected.");
      } else if (modal === "info") {
        await requestMoreInfo(id, remarks);
        toast.success("Additional information requested.");
      }
      setModal(null);
      setRemarks("");
      fetchDetail();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => { setModal(null); setRemarks(""); };

  const canAct = request && ["submitted", "under_review"].includes(request.status);

  if (loading) return <DashboardLayout><LoadingSpinner text="Loading request…" /></DashboardLayout>;

  if (!request) return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate(backPath)} className="btn-ghost btn-sm mb-4"><ArrowLeft className="w-4 h-4" /> Back</button>
        <div className="card text-center py-12">
          <p className="text-[#887B6D]">Request not found or access denied.</p>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <button onClick={() => navigate(backPath)} className="btn-ghost btn-sm mb-3">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="page-title">Clearance Request</h1>
              <p className="page-subtitle">{request.department?.name}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge status={request.status} />
              {request.status === "submitted" && (
                <button onClick={handleMarkUnderReview} className="btn-secondary btn-sm">
                  Mark Under Review
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Student info */}
        <div className="card">
          <h3 className="section-title">Student Information</h3>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#A67C52]/10 flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-[#A67C52]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 flex-1 text-sm">
              {[
                ["Name",            `${request.student?.user?.firstName} ${request.student?.user?.lastName}`],
                ["Email",           request.student?.user?.email],
                ["Registration No.", request.student?.registrationNumber],
                ["Course",          request.student?.course],
                ["Submission Count", `${request.submissionCount} submission${request.submissionCount !== 1 ? "s" : ""}`],
                ["Submitted",        formatDateTime(request.submittedAt)],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-[#887B6D] font-medium">{label}</p>
                  <p className="text-[#3D3025] font-semibold mt-0.5">{value || "—"}</p>
                </div>
              ))}
            </div>
          </div>
          {request.studentNote && (
            <div className="mt-4 p-3 bg-[#F7F3ED] rounded-lg border border-[#E5D9CA]">
              <p className="text-xs text-[#887B6D] font-medium mb-1">Student Note</p>
              <p className="text-sm text-[#3D3025]">{request.studentNote}</p>
            </div>
          )}
        </div>

        {/* Documents */}
        <div className="card">
          <h3 className="section-title">Supporting Documents ({documents.length})</h3>
          {documents.length === 0 ? (
            <p className="text-sm text-[#887B6D]">No documents uploaded.</p>
          ) : (
            <ul className="space-y-2">
              {documents.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-[#F7F3ED] border border-[#E5D9CA]">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-[#A67C52] shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-[#3D3025]">{doc.originalName}</p>
                      <p className="text-xs text-[#887B6D]">{formatFileSize(doc.fileSize)} · {formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <a
                    href={`/api/documents/${doc.id}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost btn-sm text-[#A67C52]"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Action buttons */}
        {canAct && (
          <div className="card">
            <h3 className="section-title">Actions</h3>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setModal("approve")} className="btn-success gap-2">
                <CheckCircle className="w-4 h-4" /> Approve
              </button>
              <button onClick={() => setModal("reject")} className="btn-danger gap-2">
                <XCircle className="w-4 h-4" /> Reject
              </button>
              <button onClick={() => setModal("info")} className="btn-secondary gap-2">
                <AlertCircle className="w-4 h-4" /> Request More Info
              </button>
            </div>
          </div>
        )}

        {/* Previous remarks */}
        {request.officerRemarks && (
          <div className="card border-l-4 border-l-[#D49A36] bg-[#FEF3C7]/30">
            <p className="text-xs text-[#887B6D] font-medium mb-1">Last Officer Remarks</p>
            <p className="text-sm text-[#3D3025]">{request.officerRemarks}</p>
          </div>
        )}

        {/* History */}
        {request.approvals?.length > 0 && (
          <div className="card">
            <button
              onClick={() => setShowHistory((v) => !v)}
              className="flex items-center justify-between w-full"
            >
              <h3 className="section-title mb-0">Action History ({request.approvals.length})</h3>
              {showHistory
                ? <ChevronUp className="w-4 h-4 text-[#887B6D]" />
                : <ChevronDown className="w-4 h-4 text-[#887B6D]" />}
            </button>
            {showHistory && (
              <div className="mt-4 space-y-3">
                {request.approvals.map((h) => (
                  <div key={h.id} className="flex gap-3 p-3 rounded-lg bg-[#F7F3ED] border border-[#E5D9CA]">
                    <StatusBadge status={h.action} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#3D3025]">
                        {h.officer
                          ? `${h.officer.firstName} ${h.officer.lastName}`
                          : "Student"}
                      </p>
                      {h.remarks && <p className="text-sm text-[#887B6D] mt-0.5">{h.remarks}</p>}
                      <p className="text-xs text-[#887B6D] mt-1">{formatDateTime(h.actionDate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Modal */}
      <Modal
        open={!!modal}
        onClose={closeModal}
        title={
          modal === "approve" ? "Approve Clearance" :
          modal === "reject"  ? "Reject Clearance" :
          "Request More Information"
        }
        size="sm"
        footer={
          <>
            <button onClick={closeModal} className="btn-secondary">Cancel</button>
            <button
              onClick={handleAction}
              disabled={submitting}
              className={modal === "approve" ? "btn-success" : modal === "reject" ? "btn-danger" : "btn-secondary"}
            >
              {submitting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                : modal === "approve" ? "Confirm Approve"
                  : modal === "reject" ? "Confirm Reject"
                  : "Send Request"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {modal === "approve" && (
            <p className="text-sm text-[#887B6D]">
              You are about to approve the clearance request for <strong className="text-[#3D3025]">
                {request?.student?.user?.firstName} {request?.student?.user?.lastName}
              </strong>. This action will update their clearance progress.
            </p>
          )}
          <div>
            <label className="form-label">
              Remarks {modal !== "approve" ? <span className="text-[#C65B50]">*</span> : "(optional)"}
            </label>
            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="form-input resize-none"
              placeholder={
                modal === "approve" ? "Add any comments (optional)…" :
                modal === "reject"  ? "Explain the reason for rejection (required)…" :
                "Specify what additional information is needed (required)…"
              }
            />
            {modal !== "approve" && remarks.length > 0 && remarks.length < 10 && (
              <p className="form-error">Minimum 10 characters required.</p>
            )}
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default OfficerRequestDetail;
