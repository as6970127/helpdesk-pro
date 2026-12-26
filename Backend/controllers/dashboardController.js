import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  let ticketStats;
  let totalUsers = 0;
  let totalEmployees = 0;
  let myOpenTickets = 0;

  if (req.user.role === "Admin") {
    // Admin sees all ticket statistics
    [ticketStats] = await pool.query(
      `
      SELECT
        COUNT(*) AS totalTickets,
        SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) AS openTickets,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolvedTickets
      FROM tickets
      `,
    );

    // Admin sees all active users
    const [userStats] = await pool.query(
      `
      SELECT COUNT(*) AS totalUsers
      FROM users
      WHERE is_active = 1
      `,
    );

    totalUsers = Number(userStats[0].totalUsers || 0);
  } else if (req.user.role === "Support Agent") {
    // Support Agent sees assigned + unassigned tickets
    [ticketStats] = await pool.query(
      `
      SELECT
        COUNT(*) AS totalTickets,
        SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) AS openTickets,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolvedTickets
      FROM tickets
      WHERE assigned_to = ?
         OR assigned_by = ?
         OR assigned_to IS NULL
      `,
      [req.user.id, req.user.id],
    );

    // Support Agent sees the number of active employees
    const [employeeStats] = await pool.query(
      `
      SELECT COUNT(*) AS totalEmployees
      FROM users AS u
      INNER JOIN roles AS r
        ON u.role_id = r.id
      WHERE r.role_name = 'Employee'
        AND u.is_active = 1
      `,
    );

    totalEmployees = Number(employeeStats[0].totalEmployees || 0);
  } else if (req.user.role === "Employee") {
    // Employee sees their own tickets
    [ticketStats] = await pool.query(
      `
      SELECT
        COUNT(*) AS totalTickets,
        SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) AS openTickets,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolvedTickets
      FROM tickets
      WHERE created_by = ?
         OR assigned_to = ?
      `,
      [req.user.id, req.user.id],
    );

    // Employee sees their own open tickets
    const [openTicketStats] = await pool.query(
      `
      SELECT COUNT(*) AS myOpenTickets
      FROM tickets
      WHERE (created_by = ? OR assigned_to = ?)
        AND status = 'Open'
      `,
      [req.user.id, req.user.id],
    );

    myOpenTickets = Number(openTicketStats[0].myOpenTickets || 0);
  }

  const stats = ticketStats[0];

  res.status(200).json({
    success: true,
    stats: {
      totalTickets: Number(stats.totalTickets || 0),
      openTickets: Number(stats.openTickets || 0),
      resolvedTickets: Number(stats.resolvedTickets || 0),
      totalUsers,
      totalEmployees,
      myOpenTickets,
    },
  });
});


export const getRecentTickets = asyncHandler(async (req, res) => {
  let whereClause = "";
  let values = [];

  if (req.user.role === "Support Agent") {
    whereClause = `
      WHERE assigned_to = ?
         OR assigned_to IS NULL
    `;

    values = [req.user.id];
  }

  if (req.user.role === "Employee") {
    whereClause = `
      WHERE created_by = ?
         OR assigned_to = ?
    `;

    values = [req.user.id, req.user.id];
  }

  const [tickets] = await pool.query(
    `
    SELECT
      id,
      ticket_code,
      subject,
      status,
      priority,
      created_at
    FROM tickets
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT 5
    `,
    values,
  );

  res.status(200).json({
    success: true,
    message: "Load Recent Tickets Successfully.",
    tickets,
  });
});

export const getRecentActivity = asyncHandler(async (req, res) => {
  let whereClause = "";
  let values = [];

  if (req.user.role === "Support Agent") {
    whereClause = `
    WHERE a.user_id = ?
       OR t.assigned_to = ?
       OR t.assigned_to IS NULL
  `;

    values = [req.user.id, req.user.id];
  }

  if (req.user.role === "Employee") {
    whereClause = `
      WHERE t.created_by = ?
         OR t.assigned_to = ?
    `;

    values = [req.user.id, req.user.id];
  }

  const [activities] = await pool.query(
    `
    SELECT
      a.id,
      a.action,
      a.description,
      a.created_at,
      a.ticket_id,
      t.ticket_code,
      t.subject
    FROM activity_logs AS a
    LEFT JOIN tickets AS t
      ON a.ticket_id = t.id
    ${whereClause}
    ORDER BY a.created_at DESC
    LIMIT 5
    `,
    values,
  );

  res.status(200).json({
    success: true,
    message: "Load Recent Activity Successfully.",
    activities,
  });
});