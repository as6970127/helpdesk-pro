import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import toast from "react-hot-toast";

import {
  getNotifications,
} from "../../services/notificationService.js";
import NotificationDropdown from "./NotificationDropdown.jsx";
import { useRef } from "react";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const notificationRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getNotifications();

      setNotifications(response.notifications || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.length;

  const handleNotificationRead = (notificationId) => {
    setNotifications((currentNotifications) =>
      currentNotifications.filter(
        (notification) => notification.id !== notificationId,
      ),
    );
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  return (
    <div ref={notificationRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((current) => !current);
          fetchNotifications();
        }}
        disabled={loading}
        className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed"
        aria-label="Notifications"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {isOpen && (
        <NotificationDropdown
          notifications={notifications}
          onNotificationRead={handleNotificationRead}
        />
      )}
    </div>
  );
}

export default NotificationBell;
