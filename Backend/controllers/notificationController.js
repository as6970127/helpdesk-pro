import { asyncHandler } from "../utils/asyncHandler.js";
import { getUnreadNotifications, markNotificationAsRead } from "../services/notificationService.js";

// Get unread notifications for the currently logged-in user.
export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await getUnreadNotifications(req.user.id);

  res.status(200).json({
    success: true,
    message: "Load Notifications Successfully.",
    notifications,
  });
});


// Mark one notification as read for the logged-in user.
export const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const affectedRows = await markNotificationAsRead(
    Number(id),
    req.user.id,
  );

  if (affectedRows === 0) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  res.status(200).json({
    success: true,
    message: "Notification marked as read successfully.",
  });
});