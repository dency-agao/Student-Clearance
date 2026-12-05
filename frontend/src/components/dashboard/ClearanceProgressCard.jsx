import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

const StatCard = ({ icon: Icon, color, bg, label, value }) => (
  <div
    className="flex items-center gap-2.5 p-3 rounded-xl border"
    style={{ backgroundColor: "#F7F3ED", borderColor: "#E5D9CA" }}
  >
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
      style={{ backgroundColor: bg }}
    >
      <Icon className="w-4 h-4" style={{ color }} />
    </div>
    <div>
      <p className="text-lg font-bold leading-none" style={{ color: "#3D3025" }}>{value}</p>
      <p className="text-xs mt-0.5" style={{ color: "#887B6D" }}>{label}</p>
    </div>
  </div>
);

const ClearanceProgressCard = ({ percentage = 0, summary = {}, applicationStatus }) => {
  const pct          = Math.min(100, Math.max(0, Math.round(percentage)));
  const radius       = 56;
  const circumference = 2 * Math.PI * radius;
  const offset       = circumference - (pct / 100) * circumference;
  const arcColor     = pct === 100 ? "#388E62" : pct >= 60 ? "#A67C52" : pct >= 30 ? "#D49A36" : "#C65B50";

  return (
    <div className="card">
      <h3 className="section-title">Clearance Progress</h3>
      <div className="flex flex-col sm:flex-row items-center gap-6">

        {/* Circular progress */}
        <div className="relative w-36 h-36 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#E5D9CA" strokeWidth="12" />
            <circle
              cx="64" cy="64" r={radius} fill="none"
              stroke={arcColor} strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 0.6s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color: "#3D3025" }}>{pct}%</span>
            <span className="text-xs mt-0.5" style={{ color: "#887B6D" }}>Complete</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1 w-full">
          {applicationStatus && (
            <p className="text-xs mb-3 capitalize" style={{ color: "#887B6D" }}>
              Status:{" "}
              <span className="font-medium" style={{ color: "#3D3025" }}>
                {applicationStatus.replace(/_/g, " ")}
              </span>
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <StatCard icon={CheckCircle} color="#388E62" bg="#D1FAE5" label="Approved"  value={summary.approved      ?? 0} />
            <StatCard icon={Clock}       color="#D49A36" bg="#FEF3C7" label="Pending"   value={summary.pending       ?? 0} />
            <StatCard icon={XCircle}     color="#C65B50" bg="#FEE2E2" label="Rejected"  value={summary.rejected      ?? 0} />
            <StatCard icon={AlertCircle} color="#3B82F6" bg="#DBEAFE" label="Info Req"  value={summary.moreInfoRequired ?? 0} />
          </div>
          {summary.mandatory != null && (
            <p className="text-xs mt-3" style={{ color: "#887B6D" }}>
              {summary.approved ?? 0} of{" "}
              <strong style={{ color: "#3D3025" }}>{summary.mandatory}</strong> mandatory departments cleared
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClearanceProgressCard;
