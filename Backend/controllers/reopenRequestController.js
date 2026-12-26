import { asyncHandler } from "../utils/asyncHandler.js";
import pool from "../config/db.js";
import {
  createReopenRequest,
  getPendingReopenRequests,
} from "../services/reopenRequestService.js";
import { logActivity } from "../utils/activityLogger.js";
import { createNotification } from "../services/notificationService.js";

// Employee submits a request to reopen a closed ticket.
export const requestReopen = asyncHandler(async (req, res) => {
  const { ticketId } = req.params;
  const { reason } = req.body;

  // Validate the reopen reason.
  if (!reason || reason.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Please provide a reason for reopening the ticket.",
    });
  }

  // Find the ticket and verify that it belongs to the employee.
  const [tickets] = await pool.query(
    `
      SELECT
        id,
        ticket_code,
        subject,
        status,
        created_by
      FROM tickets
      WHERE id = ?
      LIMIT 1
    `,
    [ticketId],
  );

  if (tickets.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found.",
    });
  }

  const ticket = tickets[0];

  // Only the employee who created the ticket can request reopening.
  if (req.user.role !== "Employee" || ticket.created_by !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "You Do Not Have Permission To Request Reopening.",
    });
  }

  // A ticket can only be reopened after it has been closed.
  if (ticket.status !== "Closed") {
    return res.status(400).json({
      success: false,
      message: "Only closed tickets can be reopened.",
    });
  }

  // Prevent multiple pending requests for the same ticket.
  const [pendingRequests] = await pool.query(
    `
      SELECT id
      FROM ticket_reopen_requests
      WHERE ticket_id = ?
        AND status = 'Pending'
      LIMIT 1
    `,
    [ticketId],
  );

  if (pendingRequests.length > 0) {
    return res.status(400).json({
      success: false,
      message: "A reopen request is already pending for this ticket.",
    });
  }

  // Create the reopen request.
  await createReopenRequest({
    ticketId: Number(ticketId),
    requestedBy: req.user.id,
    reason: reason.trim(),
  });

  // Record the request in the activity log.
  await logActivity({
    ticketId: Number(ticketId),
    userId: req.user.id,
    action: "Ticket Reopen Requested",
    description: `Employee requested reopening ${ticket.ticket_code}: ${reason.trim()}`,
  });

  // Notify all active Admins and Support Agents about the reopen request.
  const [reviewers] = await pool.query(
    `
    SELECT
      u.id
    FROM users AS u
    INNER JOIN roles AS r
      ON u.role_id = r.id
    WHERE u.is_active = 1
      AND r.role_name IN ('Admin', 'Support Agent')
  `,
  );

  for (const reviewer of reviewers) {
    await createNotification({
      userId: reviewer.id,
      ticketId: Number(ticketId),
      type: "Ticket Reopen Requested",
      title: "Ticket Reopen Requested",
      message: `${ticket.ticket_code} has a new reopen request.`,
    });
  }

  res.status(201).json({
    success: true,
    message: "Ticket reopen request submitted successfully.",
  });
});

// Admin/Support Agent views pending reopen requests.
export const getReopenRequests = asyncHandler(async (req, res) => {
  // Only Admin and Support Agent can review reopen requests.
  if (req.user.role !== "Admin" && req.user.role !== "Support Agent") {
    return res.status(403).json({
      success: false,
      message: "You Do Not Have Permission To View Reopen Requests.",
    });
  }

  const requests = await getPendingReopenRequests();

  res.status(200).json({
    success: true,
    message: "Load Reopen Requests Successfully.",
    requests,
  });
});

// Approve a pending reopen request.
export const approveReopenRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Only Admin and Support Agent can approve requests.
  if (req.user.role !== "Admin" && req.user.role !== "Support Agent") {
    return res.status(403).json({
      success: false,
      message: "You Do Not Have Permission To Approve Reopen Requests.",
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Lock the request so it cannot be processed twice simultaneously.
    const [requests] = await connection.query(
      `
        SELECT
          rr.id,
          rr.ticket_id,
          rr.status,
          rr.requested_by,
          t.ticket_code,
          t.subject,
          t.status AS ticket_status
        FROM ticket_reopen_requests AS rr
        INNER JOIN tickets AS t
          ON rr.ticket_id = t.id
        WHERE rr.id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [id],
    );

    if (requests.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Reopen request not found.",
      });
    }

    const request = requests[0];

    if (request.status !== "Pending") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This reopen request has already been reviewed.",
      });
    }

    // The ticket must still be closed when approving the request.
    if (request.ticket_status !== "Closed") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This ticket is no longer closed.",
      });
    }

    // Reopen the ticket.
    await connection.query(
      `
        UPDATE tickets
        SET status = 'Open'
        WHERE id = ?
      `,
      [request.ticket_id],
    );

    // Mark the reopen request as approved.
    await connection.query(
      `
        UPDATE ticket_reopen_requests
        SET
          status = 'Approved',
          reviewed_by = ?,
          reviewed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [req.user.id, id],
    );

    await connection.commit();

    // Record approval activity after the transaction succeeds.
    await logActivity({
      ticketId: request.ticket_id,
      userId: req.user.id,
      action: "Ticket Reopen Approved",
      description: `Approved reopening ${request.ticket_code}.`,
    });

    // Notify the employee who requested the reopening.
    await createNotification({
      userId: request.requested_by,
      ticketId: request.ticket_id,
      type: "Ticket Reopen Approved",
      title: "Reopen Request Approved",
      message: `${request.ticket_code} has been reopened successfully.`,
    });

    res.status(200).json({
      success: true,
      message: "Ticket reopen request approved successfully.",
    });

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

// Reject a pending reopen request.
export const rejectReopenRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Only Admin and Support Agent can reject requests.
  if (req.user.role !== "Admin" && req.user.role !== "Support Agent") {
    return res.status(403).json({
      success: false,
      message: "You Do Not Have Permission To Reject Reopen Requests.",
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Lock the request before processing it.
    const [requests] = await connection.query(
      `
        SELECT
          rr.id,
          rr.ticket_id,
          rr.requested_by,
          rr.status,
          t.ticket_code,
          t.subject,
          t.status AS ticket_status
        FROM ticket_reopen_requests AS rr
        INNER JOIN tickets AS t
          ON rr.ticket_id = t.id
        WHERE rr.id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [id],
    );

    if (requests.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Reopen request not found.",
      });
    }

    const request = requests[0];

    if (request.status !== "Pending") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This reopen request has already been reviewed.",
      });
    }

    // Reject the request without changing the ticket status.
    await connection.query(
      `
        UPDATE ticket_reopen_requests
        SET
          status = 'Rejected',
          reviewed_by = ?,
          reviewed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [req.user.id, id],
    );

    await connection.commit();

    // Record rejection activity after the transaction succeeds.
    await logActivity({
      ticketId: request.ticket_id,
      userId: req.user.id,
      action: "Ticket Reopen Rejected",
      description: `Rejected reopening ${request.ticket_code}.`,
    });

    // Notify the employee who requested the reopening.
    await createNotification({
      userId: request.requested_by,
      ticketId: request.ticket_id,
      type: "Ticket Reopen Rejected",
      title: "Reopen Request Rejected",
      message: `${request.ticket_code} reopen request has been rejected.`,
    });

    res.status(200).json({
      success: true,
      message: "Ticket reopen request rejected successfully.",
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});
