import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Award, CheckCircle, Clock, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import api from "../../services/api.js";
import { formatDate } from "../../utils/formatters.js";

const CertificatePage = () => {
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get("/certificates/my-certificate");
        setCertificate(data.data.certificate);
      } catch (err) {
        if (err.response?.status !== 404) {
          toast.error("Failed to load certificate.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await api.get("/certificates/download", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `clearance-certificate-${certificate?.certificateNumber?.replace(/\//g, "-")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Certificate downloaded.");
    } catch {
      toast.error("Download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <DashboardLayout><LoadingSpinner text="Loading certificate…" /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="page-title">Clearance Certificate</h1>
          <p className="page-subtitle">Your official university clearance document.</p>
        </div>

        {certificate ? (
          <>
            {/* Certificate card */}
            <div className="card border-2 border-[#A67C52]/30 bg-gradient-to-br from-white to-[#FAF6F2]">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#A67C52]/10 flex items-center justify-center shrink-0">
                  <Award className="w-8 h-8 text-[#A67C52]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-lg font-bold text-[#3D3025]">Certificate of Clearance</h2>
                    <span className="badge-success">Valid</span>
                  </div>
                  <p className="text-sm text-[#887B6D]">Certificate No: <span className="font-semibold text-[#3D3025]">{certificate.certificateNumber}</span></p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["Issued Date",        formatDate(certificate.issuedDate)],
                  ["Academic Year",      certificate.application?.academicYear?.name || "—"],
                  ["Verification Code",  certificate.verificationCode],
                  ["Issued By",          certificate.generatedByUser ? `${certificate.generatedByUser.firstName} ${certificate.generatedByUser.lastName}` : "Registrar"],
                ].map(([label, value]) => (
                  <div key={label} className="p-3 rounded-lg bg-[#F7F3ED] border border-[#E5D9CA]">
                    <p className="text-xs text-[#887B6D] font-medium">{label}</p>
                    <p className="text-sm font-semibold text-[#3D3025] mt-0.5 break-all">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button onClick={handleDownload} disabled={downloading} className="btn-primary">
                  {downloading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Downloading…</>
                    : <><Download className="w-4 h-4" /> Download PDF</>}
                </button>
                <a
                  href={`/verify/${certificate.verificationCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                >
                  Verify Certificate
                </a>
              </div>
            </div>

            {/* Downloads count */}
            <p className="text-xs text-[#887B6D] text-center">
              Downloaded {certificate.downloadCount ?? 0} time{certificate.downloadCount !== 1 ? "s" : ""}
            </p>
          </>
        ) : (
          /* Not yet issued */
          <div className="card flex flex-col items-center py-16 text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FEF3C7] flex items-center justify-center">
              <Clock className="w-8 h-8 text-[#D49A36]" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#3D3025]">Certificate Not Yet Issued</h3>
              <p className="text-sm text-[#887B6D] mt-1 max-w-sm">
                Your clearance certificate will be available here once the Registrar has verified and finalized your clearance. Make sure all mandatory departments have approved your request.
              </p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CertificatePage;
