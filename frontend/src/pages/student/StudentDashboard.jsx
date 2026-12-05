import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import ClearanceProgressCard from "../../components/dashboard/ClearanceProgressCard.jsx";
import DepartmentCard from "../../components/dashboard/DepartmentCard.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import { getStudentDashboard } from "../../services/clearance.service.js";
import { useAuth } from "../../context/AuthContext.jsx";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const result = await getStudentDashboard();
      setData(result);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingSpinner text="Loading your dashboard…" />
      ) : (
        <div className="space-y-6 max-w-6xl mx-auto">

          {/* Header */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="page-title">
                Welcome back, {data?.student?.user?.firstName || user?.firstName}!
              </h1>
              <p className="page-subtitle">
                {data?.student?.registrationNumber}
                {data?.student?.course && <> &nbsp;·&nbsp; {data.student.course}</>}
                {data?.academicYear?.name && <> &nbsp;·&nbsp; {data.academicYear.name}</>}
              </p>
            </div>
            <button onClick={fetchDashboard} className="btn-secondary btn-sm gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {/* Student info strip */}
          <div className="card py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {[
                { label: "Registration No.", value: data?.student?.registrationNumber },
                { label: "Faculty",          value: data?.student?.faculty },
                { label: "Department",       value: data?.student?.academicDepartment },
                { label: "Year of Study",    value: data?.student?.yearOfStudy ? `Year ${data.student.yearOfStudy}` : null },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs font-medium" style={{ color: "#887B6D" }}>{label}</p>
                  <p className="font-semibold mt-0.5 truncate" style={{ color: "#3D3025" }}>{value || "—"}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Progress card */}
          <ClearanceProgressCard
            percentage={data?.application?.completionPercentage ?? 0}
            summary={data?.summary}
            applicationStatus={data?.application?.status}
          />

          {/* Department cards */}
          <div>
            <h2 className="section-title">Clearance Departments</h2>
            {!data?.departments?.length ? (
              <p className="text-sm" style={{ color: "#887B6D" }}>No departments configured.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.departments.map(({ department, clearanceRequest, status }) => (
                  <DepartmentCard
                    key={department.id}
                    department={department}
                    clearanceRequest={clearanceRequest}
                    status={status}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboard;
