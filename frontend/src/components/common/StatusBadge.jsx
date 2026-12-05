// All colors are hardcoded — no custom Tailwind tokens
const STATUS_CONFIG = {
  not_started:        { label: "Not Started",           bg: "#F7F3ED", color: "#887B6D", dot: "#887B6D" },
  draft:              { label: "Draft",                  bg: "#F7F3ED", color: "#887B6D", dot: "#887B6D" },
  submitted:          { label: "Submitted",              bg: "#DBEAFE", color: "#1E40AF", dot: "#3B82F6" },
  under_review:       { label: "Under Review",           bg: "#FEF3C7", color: "#92400E", dot: "#D49A36" },
  more_info_required: { label: "More Info Required",     bg: "#FEF3C7", color: "#92400E", dot: "#D49A36" },
  approved:           { label: "Approved",               bg: "#D1FAE5", color: "#065F46", dot: "#388E62" },
  rejected:           { label: "Rejected",               bg: "#FEE2E2", color: "#991B1B", dot: "#C65B50" },
  in_progress:        { label: "In Progress",            bg: "#DBEAFE", color: "#1E40AF", dot: "#3B82F6" },
  completed:          { label: "Completed",              bg: "#D1FAE5", color: "#065F46", dot: "#388E62" },
  finalized:          { label: "Finalized",              bg: "#D1FAE5", color: "#065F46", dot: "#388E62" },
  // approval history actions
  resubmitted:        { label: "Resubmitted",            bg: "#DBEAFE", color: "#1E40AF", dot: "#3B82F6" },
};

const StatusBadge = ({ status, className = "" }) => {
  const cfg = STATUS_CONFIG[status] || { label: status || "Unknown", bg: "#F7F3ED", color: "#887B6D", dot: "#887B6D" };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${className}`}
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: cfg.dot }}
      />
      {cfg.label}
    </span>
  );
};

export default StatusBadge;
