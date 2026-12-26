import { useState } from "react";
import toast from "react-hot-toast";

import { markNotificationAsRead } from "../../services/notificationService.js";

function NotificationDropdown({ notifications = [], onNotificationRead }) {
  const [actionLoading, setActionLoading] = useState(null);

  const handleNotificationClick = async (notificationId) => {
    try {
      setActionLoading(notificationId);

      await markNotificationAsRead(notificationId);

      onNotificationRead?.(notificationId);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to mark notification as read.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-lg border border-slate-800 bg-slate-900 shadow-xl">
      <div className="border-b border-slate-800 px-4 py-3">
        <h3 className="text-sm font-semibold text-white">Notifications</h3>
      </div>

      {notifications.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="text-sm text-slate-400">No new notifications.</p>
        </div>
      ) : (
        <div className="custom-scrollbar max-h-96 overflow-y-auto">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => handleNotificationClick(notification.id)}
              disabled={actionLoading === notification.id}
              className="w-full border-b border-slate-800 px-4 py-3 text-left transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <p className="text-sm font-medium text-white">
                {notification.title}
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                {notification.message}
              </p>

              <p className="mt-2 text-[11px] text-slate-500">
                {new Date(notification.created_at).toLocaleString()}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
