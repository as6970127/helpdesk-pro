import pool from "../config/db.js";

// Create a comment for a ticket.
export const createComment = async ({ ticketId, userId, comment }) => {
  const [result] = await pool.query(
    `
      INSERT INTO ticket_comments (
        ticket_id,
        user_id,
        comment
      )
      VALUES (?, ?, ?)
    `,
    [ticketId, userId, comment],
  );

  return result.insertId;
};

// Get all comments for a ticket.
export const getTicketComments = async (ticketId) => {
  const [comments] = await pool.query(
    `
      SELECT
        tc.id,
        tc.ticket_id,
        tc.user_id,
        u.full_name AS user_name,
        r.role_name AS user_role,
        tc.comment,
        tc.created_at
      FROM ticket_comments AS tc
      INNER JOIN users AS u
        ON tc.user_id = u.id
      INNER JOIN roles AS r
        ON u.role_id = r.id
      WHERE tc.ticket_id = ?
      ORDER BY tc.created_at ASC
    `,
    [ticketId],
  );

  return comments;
};



// Update an existing comment.
export const updateComment = async ({
  commentId,
  userId,
  comment,
}) => {
  const [result] = await pool.query(
    `
      UPDATE ticket_comments
      SET comment = ?
      WHERE id = ?
        AND user_id = ?
    `,
    [comment, commentId, userId],
  );

  return result.affectedRows;
};


// Delete a comment.
export const deleteComment = async ({
  commentId,
}) => {
  const [result] = await pool.query(
    `
      DELETE FROM ticket_comments
      WHERE id = ?
    `,
    [commentId],
  );

  return result.affectedRows;
};
