import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle, XCircle, Loader2, GraduationCap, Shield } from "lucide-react";
import api from "../services/api.js";
import { formatDate } from "../utils/formatters.js";

const CertificateVerifyPage = () => {
  const { code } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await api.get(`/certificates/verify/${code}`);
        setResult(data.data);
      } catch (err) {
        setResult({ isValid: false, message: err.response?.data?.message || "Verification failed." });
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [code]);

  return (
    <div className="min-h-screen bg-[#F7F3ED] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#A67C52] rounded-2xl mb-4 shadow-lg">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#3D3025]">ClearCampus</h1>
          <p className="text-sm text-[#887B6D]">Certificate Verification Portal</p>
        </div>

        <div className="card">
          {loading ? (
            <div className="flex flex-col items-center py-10 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#A67C52]" />
              <p className="text-sm text-[#887B6D]">Verifying certificate…</p>
            </div>
          ) : result?.isValid ? (
            <>
              <div className="flex flex-col items-center mb-6">
                <div className="w-14 h-14 rounded-full bg-[#D1FAE5] flex items-center justify-center mb-3">
                  <CheckCircle className="w-8 h-8 text-[#388E62]" />
                </div>
                <h2 className="text-xl font-bold text-[#3D3025]">Valid Certificate</h2>
                <p className="text-sm text-[#887B6D] mt-1">{result.message}</p>
              </div>

              <div className="space-y-3">
                {[
                  ["Certificate Number", result.certificateNumber],
                  ["Student Name",       result.studentName],
                  ["Registration No.",   result.registrationNumber],
                  ["Programme",          result.course],
                  ["Academic Year",      result.academicYear || "—"],
                  ["Date Issued",        formatDate(result.issuedDate)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-2 border-b border-[#E5D9CA] last:border-0">
                    <span className="text-sm text-[#887B6D] font-medium">{label}</span>
                    <span className="text-sm text-[#3D3025] font-semibold text-right">{value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-3 bg-[#D1FAE5] rounded-lg flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#388E62] shrink-0" />
                <p className="text-xs text-[#065F46]">
                  This certificate has been verified as authentic and was issued by ClearCampus University.
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-8 text-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FEE2E2] flex items-center justify-center">
                <XCircle className="w-8 h-8 text-[#C65B50]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#3D3025]">Invalid Certificate</h2>
                <p className="text-sm text-[#887B6D] mt-1">{result?.message || "This verification code is not valid."}</p>
              </div>
              <div className="p-3 bg-[#FEE2E2] rounded-lg w-full">
                <p className="text-xs text-[#991B1B]">
                  If you believe this is an error, please contact the university registrar.
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[#E5D9CA] text-center">
            <p className="text-xs text-[#887B6D]">
              Verification code: <span className="font-mono font-semibold">{code}</span>
            </p>
            <Link to="/login" className="text-xs text-[#A67C52] hover:underline mt-2 block">
              Return to ClearCampus
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerifyPage;
