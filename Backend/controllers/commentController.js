import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createComment,
  deleteComment,
  getTicketComments,
  updateComment,
} from "../services/commentService.js";
import { logActivity } from "../utils/activityLogger.js";
import { createNotification } from "../services/notificationService.js";

// Add a comment to a ticket.
export const addComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { comment } = req.body;

  // Validate comment text.
  if (!comment || !comment.trim()) {
    return res.status(400).json({
      success: false,
      message: "Comment is required.",
    });
  }

  // Check whether the ticket exists.
  const [tickets] = await pool.query(
    `
    SELECT
      id,
      ticket_code,
      status,
      created_by,
      assigned_to
    FROM tickets
    WHERE id = ?
  `,
    [id],
  );

  if (tickets.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found.",
    });
  }

  const ticket = tickets[0];

  // Check whether the logged-in user can access this ticket.
  if (
    req.user.role === "Employee" &&
    Number(ticket.created_by) !== Number(req.user.id) &&
    Number(ticket.assigned_to) !== Number(req.user.id)
  ) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to comment on this ticket.",
    });
  }

  // Closed tickets cannot receive new comments.
  if (ticket.status === "Closed") {
    return res.status(400).json({
      success: false,
      message: "Comments are disabled for closed tickets.",
    });
  }

  const commentId = await createComment({
    ticketId: Number(id),
    userId: req.user.id,
    comment: comment.trim(),
  });

  // Record the comment in the ticket activity history.
  await logActivity({
    ticketId: Number(id),
    userId: req.user.id,
    action: "Ticket Comment Added",
    description: `Added a comment to ticket ${ticket.ticket_code}.`,
  });

  // Notify the ticket creator and current assignee about the new comment.
  const recipients = new Set();

  if (ticket.created_by && Number(ticket.created_by) !== Number(req.user.id)) {
    recipients.add(Number(ticket.created_by));
  }

  if (
    ticket.assigned_to &&
    Number(ticket.assigned_to) !== Number(req.user.id)
  ) {
    recipients.add(Number(ticket.assigned_to));
  }

  for (const userId of recipients) {
    await createNotification({
      userId,
      ticketId: Number(id),
      type: "New Ticket Comment",
      title: "New Ticket Comment",
      message: `A new comment was added to ticket ${id}.`,
    });
  }

  res.status(201).json({
    success: true,
    message: "Comment added successfully.",
    commentId,
  });
});

// Get all comments for a ticket.
export const getComments = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const comments = await getTicketComments(Number(id));

  res.status(200).json({
    success: true,
    message: "Comments loaded successfully.",
    comments,
  });
});



// Update the logged-in user's own comment.
export const editComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { comment } = req.body;

  // Validate the new comment.
  if (!comment || !comment.trim()) {
    return res.status(400).json({
      success: false,
      message: "Comment is required.",
    });
  }

  // Get the comment and its related ticket.
  const [comments] = await pool.query(
    `
      SELECT
        tc.id,
        tc.ticket_id,
        tc.user_id,
        t.status,
        t.ticket_code
      FROM ticket_comments AS tc
      INNER JOIN tickets AS t
        ON tc.ticket_id = t.id
      WHERE tc.id = ?
    `,
    [id],
  );

  if (comments.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Comment not found.",
    });
  }

  const existingComment = comments[0];

  // Comments cannot be edited after the ticket is closed.
  if (existingComment.status === "Closed") {
    return res.status(400).json({
      success: false,
      message: "Comments cannot be edited on closed tickets.",
    });
  }

  // Only the comment owner can edit their comment.
  if (Number(existingComment.user_id) !== Number(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: "You can only edit your own comment.",
    });
  }

  const affectedRows = await updateComment({
    commentId: Number(id),
    userId: req.user.id,
    comment: comment.trim(),
  });

  if (affectedRows === 0) {
    return res.status(400).json({
      success: false,
      message: "Unable to update comment.",
    });
  }

  await logActivity({
    ticketId: existingComment.ticket_id,
    userId: req.user.id,
    action: "Ticket Comment Updated",
    description: `Updated a comment on ticket ${existingComment.ticket_code}.`,
  });

  res.status(200).json({
    success: true,
    message: "Comment updated successfully.",
  });
});



// Delete a comment. Only Admin can delete comments.
export const removeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Only Admin can delete comments.
  if (req.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "Only Admin can delete comments.",
    });
  }

  // Get the comment and related ticket.
  const [comments] = await pool.query(
    `
      SELECT
        tc.id,
        tc.ticket_id,
        t.status,
        t.ticket_code
      FROM ticket_comments AS tc
      INNER JOIN tickets AS t
        ON tc.ticket_id = t.id
      WHERE tc.id = ?
    `,
    [id],
  );

  if (comments.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Comment not found.",
    });
  }

  const existingComment = comments[0];

  // Comments cannot be deleted after the ticket is closed.
  if (existingComment.status === "Closed") {
    return res.status(400).json({
      success: false,
      message: "Comments cannot be deleted on closed tickets.",
    });
  }

  const affectedRows = await deleteComment({
    commentId: Number(id),
  });

  if (affectedRows === 0) {
    return res.status(400).json({
      success: false,
      message: "Unable to delete comment.",
    });
  }

  await logActivity({
    ticketId: existingComment.ticket_id,
    userId: req.user.id,
    action: "Ticket Comment Deleted",
    description: `Deleted a comment from ticket ${existingComment.ticket_code}.`,
  });

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully.",
  });
});
