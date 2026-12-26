import api from "./api.js";

// Get unread notifications for the logged-in user.
export const getNotifications = async () => {
  const response = await api.get("/notifications");

  return response.data;
};

// Mark one notification as read.
export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(`/notifications/${notificationId}/read`);

  return response.data;
};
