import { useEffect } from "react";
import { Bell, CheckCheck } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import useNotifications from "../../hooks/useNotifications.js";
import { formatDateTime } from "../../utils/formatters.js";

const TYPE_BG = {
  clearance_approved:  { bg: "#D1FAE5", color: "#388E62" },
  clearance_rejected:  { bg: "#FEE2E2", color: "#C65B50" },
  more_info_required:  { bg: "#FEF3C7", color: "#D49A36" },
  clearance_submitted: { bg: "#DBEAFE", color: "#3B82F6" },
  clearance_finalized: { bg: "#D1FAE5", color: "#388E62" },
  new_request:         { bg: "#F2E9DE", color: "#A67C52" },
  system:              { bg: "#F7F3ED", color: "#887B6D" },
};

const NotificationsPage = () => {
  const { notifications, loading, fetchNotifications, handleMarkRead, handleMarkAllRead } = useNotifications();

  useEffect(() => { fetchNotifications(); }, []);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Notifications</h1>
            <p className="page-subtitle">Stay updated on your clearance progress.</p>
          </div>
          {notifications.some((n) => !n.isRead) && (
            <button onClick={handleMarkAllRead} className="btn-secondary btn-sm gap-1.5">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="You'll be notified here when your clearance requests are reviewed."
          />
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => {
              const tc = TYPE_BG[notif.type] || TYPE_BG.system;
              return (
                <div
                  key={notif.id}
                  onClick={() => !notif.isRead && handleMarkRead(notif.id)}
                  className="card py-4 cursor-pointer transition-all hover:shadow-md"
                  style={{
                    borderLeft: notif.isRead ? "4px solid transparent" : "4px solid #A67C52",
                    backgroundColor: notif.isRead ? "#FFFFFF" : "#FAF6F2",
                    opacity: notif.isRead ? 0.85 : 1,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: tc.bg }}
                    >
                      <Bell className="w-4 h-4" style={{ color: tc.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className="text-sm font-medium"
                          style={{ color: notif.isRead ? "#887B6D" : "#3D3025" }}
                        >
                          {notif.title}
                        </p>
                        <span className="text-xs whitespace-nowrap" style={{ color: "#887B6D" }}>
                          {formatDateTime(notif.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm mt-0.5" style={{ color: "#887B6D" }}>{notif.message}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default NotificationsPage;
