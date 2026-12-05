import { useNavigate } from "react-router-dom";
import {
  GraduationCap, BookOpen, Landmark, Monitor, Home,
  Users, Trophy, ChevronRight, CheckCircle, Clock,
  XCircle, AlertCircle, Circle, Building2,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";

const ICONS = { GraduationCap, BookOpen, Landmark, Monitor, Home, Users, Trophy, Building2 };

const LEFT_BORDER = {
  approved:          "4px solid #388E62",
  rejected:          "4px solid #C65B50",
  submitted:         "4px solid #3B82F6",
  under_review:      "4px solid #D49A36",
  more_info_required:"4px solid #D49A36",
  not_started:       "4px solid transparent",
  draft:             "4px solid #E5D9CA",
};

const STATUS_ICON = {
  approved:          { icon: CheckCircle, color: "#388E62" },
  rejected:          { icon: XCircle,     color: "#C65B50" },
  submitted:         { icon: Clock,       color: "#3B82F6" },
  under_review:      { icon: Clock,       color: "#D49A36" },
  more_info_required:{ icon: AlertCircle, color: "#D49A36" },
  not_started:       { icon: Circle,      color: "#887B6D" },
  draft:             { icon: Circle,      color: "#C4A484" },
};

const DepartmentCard = ({ department, clearanceRequest, status = "not_started" }) => {
  const navigate   = useNavigate();
  const Icon       = ICONS[department.icon] || GraduationCap;
  const si         = STATUS_ICON[status] || STATUS_ICON.not_started;
  const SIcon      = si.icon;

  return (
    <div
      onClick={() => navigate(`/student/departments/${department.id}`)}
      className="card cursor-pointer transition-shadow hover:shadow-md overflow-hidden"
      style={{ borderLeft: LEFT_BORDER[status] || "4px solid transparent" }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: "#F2E9DE" }}
        >
          <Icon className="w-5 h-5" style={{ color: "#A67C52" }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold truncate" style={{ color: "#3D3025" }}>
                {department.name}
              </h4>
              {!department.isMandatory && (
                <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#887B6D" }}>
                  Optional
                </span>
              )}
            </div>
            <SIcon className="w-5 h-5 shrink-0 mt-0.5" style={{ color: si.color }} />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <StatusBadge status={status} />
            {clearanceRequest?.submittedAt && (
              <span className="text-xs" style={{ color: "#887B6D" }}>
                {new Date(clearanceRequest.submittedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1 text-xs font-medium" style={{ color: "#A67C52" }}>
        View details <ChevronRight className="w-3.5 h-3.5" />
      </div>
    </div>
  );
};

export default DepartmentCard;
