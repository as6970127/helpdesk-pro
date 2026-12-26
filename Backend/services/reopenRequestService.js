import pool from "../config/db.js";

// Create a new reopen request for a ticket.
export const createReopenRequest = async ({
  ticketId,
  requestedBy,
  reason,
}) => {
  const [result] = await pool.query(
    `
      INSERT INTO ticket_reopen_requests (
        ticket_id,
        requested_by,
        reason
      )
      VALUES (?, ?, ?)
    `,
    [ticketId, requestedBy, reason],
  );

  return result.insertId;
};

// Get pending reopen requests for Support Agents/Admins.
export const getPendingReopenRequests = async () => {
  const [requests] = await pool.query(
    `
      SELECT
        rr.id,
        rr.ticket_id,
        rr.requested_by,
        rr.reason,
        rr.status,
        rr.created_at,

        t.ticket_code,
        t.subject,

        requester.full_name AS requested_by_name

      FROM ticket_reopen_requests AS rr

      INNER JOIN tickets AS t
        ON rr.ticket_id = t.id

      INNER JOIN users AS requester
        ON rr.requested_by = requester.id

      WHERE rr.status = 'Pending'

      ORDER BY rr.created_at DESC
    `,
  );

  return requests;
};
