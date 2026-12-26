import pool from "../config/db.js";

export const logActivity = async ({
  ticketId = null,
  categoryId = null,
  userId,
  targetUserId = null,
  action,
  description,
}) => {
  await pool.query(
    `
      INSERT INTO activity_logs (
        ticket_id,
        category_id,
        user_id,
        target_user_id,
        action,
        description
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [ticketId, categoryId, userId, targetUserId, action, description],
  );
};