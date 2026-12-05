import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft, Send, RotateCcw, Upload, FileText, CheckCircle,
  Clock, XCircle, AlertCircle, Info, Loader2, ChevronDown, ChevronUp,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import Modal from "../../components/common/Modal.jsx";
import {
  getDepartmentById, submitClearance, getClearanceRequestDetail, getMyApplications,
} from "../../services/clearance.service.js";
import api from "../../services/api.js";
import { formatDate, formatDateTime, formatFileSize } from "../../utils/formatters.js";

const DepartmentClearancePage = () => {
  const { deptId } = useParams();
  const navigate   = useNavigate();

  const [department, setDepartment] = useState(null);
  const [request, setRequest]       = useState(null);
  const [history, setHistory]       = useState([]);
  const [documents, setDocuments]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading]   = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [studentNote, setStudentNote] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadModal, setUploadModal] = useState(false);

  const canSubmit = !request || ["not_started", "draft", "rejected", "more_info_required"].includes(request.status);
  const canUpload = !request || ["not_started", "draft", "submitted", "more_info_required", "rejected"].includes(request.status);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const deptData = await getDepartmentById(deptId);
      setDepartment(deptData.department);

      const apps    = await getMyApplications();
      const existing = apps.requests?.find((r) => r.departmentId === deptId);
      if (existing) {
        const detail = await getClearanceRequestDetail(existing.id);
        setRequest(detail.request);
        setHistory(detail.request.approvals || []);
        const { data } = await api.get(`/documents/request/${existing.id}`);
        setDocuments(data.data.documents || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load department details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [deptId]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await submitClearance(deptId, studentNote);
      toast.success("Clearance request submitted successfully!");
      setStudentNote("");
      await fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit clearance.");
    } finally { setSubmitting(false); }
  };

  const handleUpload = async () => {
    if (!uploadFile || !request) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("document", uploadFile);
      formData.append("clearanceRequestId", request.id);
      if (uploadDesc) formData.append("description", uploadDesc);
      await api.post("/documents/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Document uploaded.");
      setUploadModal(false);
      setUploadFile(null);
      setUploadDesc("");
      const { data } = await api.get(`/documents/request/${request.id}`);
      setDocuments(data.data.documents || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed.");
    } finally { setUploading(false); }
  };

  if (loading) return <DashboardLayout><LoadingSpinner text="Loading department…" /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Back + header */}
        <div>
          <button onClick={() => navigate("/student/dashboard")} className="btn-ghost btn-sm mb-3">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="page-title">{department?.name}</h1>
              <p className="page-subtitle">{department?.description}</p>
            </div>
            {request && <StatusBadge status={request.status} />}
          </div>
        </div>

        {/* Instructions */}
        {department?.clearanceInstructions && (
          <div className="card" style={{ backgroundColor: "#FAF6F2", borderLeft: "4px solid #A67C52" }}>
            <div className="flex gap-3">
              <Info className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#A67C52" }} />
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: "#3D3025" }}>Instructions</p>
                <p className="text-sm" style={{ color: "#887B6D" }}>{department.clearanceInstructions}</p>
              </div>
            </div>
          </div>
        )}

        {/* Requirements */}
        {department?.requirements?.length > 0 && (
          <div className="card">
            <h3 className="section-title">Requirements</h3>
            <ul className="space-y-2.5">
              {department.requirements.map((req) => (
                <li key={req.id} className="flex items-start gap-2.5 text-sm">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: "#F2E9DE" }}
                  >
                    <CheckCircle className="w-3 h-3" style={{ color: "#A67C52" }} />
                  </div>
                  <div>
                    <span className="font-medium" style={{ color: "#3D3025" }}>{req.title}</span>
                    {req.description && <span style={{ color: "#887B6D" }}> — {req.description}</span>}
                    {req.isDocumentRequired && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>
                        Doc required
                      </span>
                    )}
                    {!req.isMandatory && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: "#F7F3ED", color: "#887B6D" }}>
                        Optional
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Officer remarks banner */}
        {request?.officerRemarks && ["rejected", "more_info_required"].includes(request.status) && (
          <div
            className="card"
            style={{
              borderLeft: `4px solid ${request.status === "rejected" ? "#C65B50" : "#D49A36"}`,
              backgroundColor: request.status === "rejected" ? "#FFF5F5" : "#FFFBEB",
            }}
          >
            <div className="flex gap-3">
              {request.status === "rejected"
                ? <XCircle className="w-5 h-5 shrink-0" style={{ color: "#C65B50" }} />
                : <AlertCircle className="w-5 h-5 shrink-0" style={{ color: "#D49A36" }} />}
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: "#3D3025" }}>
                  {request.status === "rejected" ? "Rejection Reason" : "Additional Information Required"}
                </p>
                <p className="text-sm" style={{ color: "#887B6D" }}>{request.officerRemarks}</p>
              </div>
            </div>
          </div>
        )}

        {/* Submission form */}
        <div className="card">
          <h3 className="section-title">
            {request ? "Resubmit Clearance Request" : "Submit Clearance Request"}
          </h3>

          {request && !canSubmit ? (
            <div className="p-4 rounded-lg" style={{ backgroundColor: "#F7F3ED", border: "1px solid #E5D9CA" }}>
              <div className="flex items-center gap-2 text-sm" style={{ color: "#887B6D" }}>
                <Clock className="w-4 h-4 shrink-0" />
                <span>
                  {request.status === "submitted"    && "Your request has been submitted and is awaiting review."}
                  {request.status === "under_review" && "Your request is currently being reviewed by the officer."}
                  {request.status === "approved"     && "Your clearance has been approved by this department. ✓"}
                </span>
              </div>
              {request.submittedAt && (
                <p className="text-xs mt-2" style={{ color: "#887B6D" }}>
                  Submitted: {formatDateTime(request.submittedAt)}
                </p>
              )}
              {request.approvedAt && (
                <p className="text-xs mt-1" style={{ color: "#388E62" }}>
                  Approved: {formatDateTime(request.approvedAt)}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {request?.submissionCount > 0 && (
                <p className="text-xs" style={{ color: "#887B6D" }}>
                  Resubmission #{request.submissionCount + 1}
                </p>
              )}
              <div>
                <label className="form-label">Note to Officer (optional)</label>
                <textarea
                  rows={4}
                  value={studentNote}
                  onChange={(e) => setStudentNote(e.target.value)}
                  className="form-input resize-none"
                  placeholder="Add any relevant notes or explanations for the department officer…"
                  maxLength={2000}
                />
                <p className="form-hint text-right">{studentNote.length}/2000</p>
              </div>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
                {submitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
                  : request
                    ? <><RotateCcw className="w-4 h-4" /> Resubmit Request</>
                    : <><Send className="w-4 h-4" /> Submit Request</>}
              </button>
            </div>
          )}
        </div>

        {/* Documents */}
        {request && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title mb-0">Supporting Documents</h3>
              {canUpload && (
                <button onClick={() => setUploadModal(true)} className="btn-secondary btn-sm gap-1.5">
                  <Upload className="w-4 h-4" /> Upload
                </button>
              )}
            </div>

            {documents.length === 0 ? (
              <p className="text-sm" style={{ color: "#887B6D" }}>No documents uploaded yet.</p>
            ) : (
              <ul className="space-y-2">
                {documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ backgroundColor: "#F7F3ED", border: "1px solid #E5D9CA" }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 shrink-0" style={{ color: "#A67C52" }} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: "#3D3025" }}>
                          {doc.originalName}
                        </p>
                        <p className="text-xs" style={{ color: "#887B6D" }}>
                          {formatFileSize(doc.fileSize)} · {formatDate(doc.createdAt)}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`/api/documents/${doc.id}/download`}
                      target="_blank" rel="noreferrer"
                      className="btn-ghost btn-sm shrink-0 ml-2"
                      style={{ color: "#A67C52" }}
                    >
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Submission history */}
        {history.length > 0 && (
          <div className="card">
            <button
              onClick={() => setShowHistory((v) => !v)}
              className="flex items-center justify-between w-full"
            >
              <h3 className="section-title mb-0">Submission History ({history.length})</h3>
              {showHistory
                ? <ChevronUp className="w-4 h-4" style={{ color: "#887B6D" }} />
                : <ChevronDown className="w-4 h-4" style={{ color: "#887B6D" }} />}
            </button>

            {showHistory && (
              <div className="mt-4 space-y-3">
                {history.map((h) => (
                  <div
                    key={h.id}
                    className="flex gap-3 p-3 rounded-lg text-sm"
                    style={{ backgroundColor: "#F7F3ED", border: "1px solid #E5D9CA" }}
                  >
                    <StatusBadge status={h.action} />
                    <div className="min-w-0">
                      <p className="font-medium" style={{ color: "#3D3025" }}>
                        {h.officer
                          ? `${h.officer.firstName} ${h.officer.lastName} (${h.officer.role.replace(/_/g, " ")})`
                          : "Student"}
                      </p>
                      {h.remarks && (
                        <p className="mt-0.5" style={{ color: "#887B6D" }}>{h.remarks}</p>
                      )}
                      <p className="text-xs mt-1" style={{ color: "#887B6D" }}>
                        {formatDateTime(h.actionDate)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upload modal */}
      <Modal
        open={uploadModal}
        onClose={() => { setUploadModal(false); setUploadFile(null); setUploadDesc(""); }}
        title="Upload Document"
        size="sm"
        footer={
          <>
            <button onClick={() => setUploadModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleUpload} disabled={!uploadFile || uploading} className="btn-primary">
              {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</> : "Upload"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="form-label">Select file (PDF, JPG, PNG — max 5 MB)</label>
            <input
              type="file" accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setUploadFile(e.target.files[0])}
              className="form-input py-1.5"
            />
          </div>
          <div>
            <label className="form-label">Description (optional)</label>
            <input
              type="text" value={uploadDesc}
              onChange={(e) => setUploadDesc(e.target.value)}
              className="form-input" placeholder="e.g. Fee payment receipt"
            />
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default DepartmentClearancePage;
