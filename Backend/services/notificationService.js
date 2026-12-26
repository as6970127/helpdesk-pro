import pool from "../config/db.js";

// Create a notification for a specific user.
export const createNotification = async ({
  userId,
  ticketId = null,
  type,
  title,
  message,
}) => {
  await pool.query(
    `
      INSERT INTO notifications (
        user_id,
        ticket_id,
        type,
        title,
        message
      )
      VALUES (?, ?, ?, ?, ?)
    `,
    [userId, ticketId, type, title, message],
  );
};

// Get unread notifications for a user.
export const getUnreadNotifications = async (userId) => {
  const [notifications] = await pool.query(
    `
      SELECT
        id,
        ticket_id,
        type,
        title,
        message,
        is_read,
        created_at
      FROM notifications
      WHERE user_id = ?
        AND is_read = FALSE
      ORDER BY created_at DESC
    `,
    [userId],
  );

  return notifications;
};

// Mark one notification as read for the logged-in user.
export const markNotificationAsRead = async (
  notificationId,
  userId,
) => {
  const [result] = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = ?
        AND user_id = ?
    `,
    [notificationId, userId],
  );

  return result.affectedRows;
};