import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getReportTicketFilter } from "../utils/reportFilters.js";

export const getReportSummary = asyncHandler(async (req, res) => {
  const { clause, values } = getReportTicketFilter(req);

  const [rows] = await pool.query(
    `
        SELECT
          COUNT(*) AS totalTickets,

          SUM(
            CASE
              WHEN t.status = 'Open' THEN 1
              ELSE 0
            END
          ) AS openTickets,

          SUM(
            CASE
              WHEN t.status = 'In Progress' THEN 1
              ELSE 0
            END
          ) AS inProgressTickets,

          SUM(
            CASE
              WHEN t.status = 'Resolved' THEN 1
              ELSE 0
            END
          ) AS resolvedTickets,

          SUM(
            CASE
              WHEN t.status = 'Closed' THEN 1
              ELSE 0
            END
          ) AS closedTickets

        FROM tickets AS t
        WHERE 1 = 1
        ${clause}
      `,
    values,
  );

  const summary = rows[0];

  res.status(200).json({
    success: true,
    message: "Report summary loaded successfully.",
    data: {
      totalTickets: Number(summary.totalTickets || 0),
      openTickets: Number(summary.openTickets || 0),
      inProgressTickets: Number(summary.inProgressTickets || 0),
      resolvedTickets: Number(summary.resolvedTickets || 0),
      closedTickets: Number(summary.closedTickets || 0),
    },
  });
});

export const getTicketStatusReport = asyncHandler(async (req, res) => {
  const { clause, values } = getReportTicketFilter(req);

  const [rows] = await pool.query(
    `
        SELECT
          t.status,
          COUNT(*) AS total
        FROM tickets AS t
        WHERE 1 = 1
        ${clause}
        GROUP BY t.status
        ORDER BY
          CASE t.status
            WHEN 'Open' THEN 1
            WHEN 'In Progress' THEN 2
            WHEN 'Resolved' THEN 3
            WHEN 'Closed' THEN 4
            ELSE 5
          END
      `,
    values,
  );

  const statusOrder = ["Open", "In Progress", "Resolved", "Closed"];

  const statusReport = statusOrder.map((status) => {
    const row = rows.find((item) => item.status === status);

    return {
      status,
      total: Number(row?.total || 0),
    };
  });

  res.status(200).json({
    success: true,
    message: "Ticket status report loaded successfully.",
    data: statusReport,
  });
});

export const getTicketPriorityReport = asyncHandler(async (req, res) => {
  const { clause, values } = getReportTicketFilter(req);

  const [rows] = await pool.query(
    `
        SELECT
          t.priority,
          COUNT(*) AS total
        FROM tickets AS t
        WHERE 1 = 1
        ${clause}
        GROUP BY t.priority
        ORDER BY
          CASE t.priority
            WHEN 'Low' THEN 1
            WHEN 'Medium' THEN 2
            WHEN 'High' THEN 3
            WHEN 'Urgent' THEN 4
            ELSE 5
          END
      `,
    values,
  );

  const priorityOrder = ["Low", "Medium", "High", "Urgent"];

  const priorityReport = priorityOrder.map((priority) => {
    const row = rows.find((item) => item.priority === priority);

    return {
      priority,
      total: Number(row?.total || 0),
    };
  });

  res.status(200).json({
    success: true,
    message: "Ticket priority report loaded successfully.",
    data: priorityReport,
  });
});

export const getTicketCategoryReport = asyncHandler(async (req, res) => {
  const { clause, values } = getReportTicketFilter(req);

  const [rows] = await pool.query(
    `
        SELECT
          c.id AS categoryId,
          c.name AS category,
          COUNT(t.id) AS total
        FROM tickets AS t
        INNER JOIN categories AS c
          ON c.id = t.category_id
        WHERE 1 = 1
        ${clause}
        GROUP BY c.id, c.name
        ORDER BY total DESC, c.name ASC
      `,
    values,
  );

  const categoryReport = rows.map((row) => ({
    categoryId: row.categoryId,
    category: row.category,
    total: Number(row.total || 0),
  }));

  res.status(200).json({
    success: true,
    message: "Ticket category report loaded successfully.",
    data: categoryReport,
  });
});

export const getTicketTrendReport = asyncHandler(async (req, res) => {
  const { clause, values } = getReportTicketFilter(req);

  const requestedDays = Number(req.query.days) || 30;

  const days = Math.min(Math.max(requestedDays, 7), 365);

  const trendValues = [days, ...values];

  const [rows] = await pool.query(
    `
        SELECT
          DATE(t.created_at) AS date,
          COUNT(*) AS total
        FROM tickets AS t
        WHERE t.created_at >= DATE_SUB(
          CURDATE(),
          INTERVAL ? DAY
        )
        ${clause}
        GROUP BY DATE(t.created_at)
        ORDER BY date ASC
      `,
    trendValues,
  );

  const trendReport = rows.map((row) => ({
    date: row.date,
    total: Number(row.total || 0),
  }));

  res.status(200).json({
    success: true,
    message: "Ticket trend report loaded successfully.",
    data: trendReport,
  });
});

export const getUserReport = asyncHandler(async (req, res) => {
  const [summaryRows] = await pool.query(
    `
        SELECT
          COUNT(*) AS totalUsers,

          SUM(
            CASE
              WHEN u.is_active = 1 THEN 1
              ELSE 0
            END
          ) AS activeUsers,

          SUM(
            CASE
              WHEN u.is_active = 0 THEN 1
              ELSE 0
            END
          ) AS inactiveUsers

        FROM users AS u
      `,
  );

  const [roleRows] = await pool.query(
    `
        SELECT
          r.id AS roleId,
          r.role_name AS role,
          COUNT(u.id) AS total
        FROM roles AS r
        LEFT JOIN users AS u
          ON u.role_id = r.id
        GROUP BY r.id, r.role_name
        ORDER BY total DESC, r.role_name ASC
      `,
  );

  const summary = summaryRows[0];

  res.status(200).json({
    success: true,
    message: "User report loaded successfully.",
    data: {
      totalUsers: Number(summary.totalUsers || 0),
      activeUsers: Number(summary.activeUsers || 0),
      inactiveUsers: Number(summary.inactiveUsers || 0),

      usersByRole: roleRows.map((row) => ({
        roleId: row.roleId,
        role: row.role,
        total: Number(row.total || 0),
      })),
    },
  });
});

export const getAgentPerformanceReport = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `
        SELECT
          u.id AS agentId,
          u.full_name AS agentName,

          COUNT(t.id) AS assignedTickets,

          SUM(
            CASE
              WHEN t.status = 'Resolved' THEN 1
              ELSE 0
            END
          ) AS resolvedTickets,

          SUM(
            CASE
              WHEN t.status = 'Closed' THEN 1
              ELSE 0
            END
          ) AS closedTickets

        FROM users AS u

        INNER JOIN roles AS r
          ON r.id = u.role_id

        LEFT JOIN tickets AS t
          ON t.assigned_to = u.id

        WHERE r.role_name = 'Support Agent'
          AND u.is_active = 1

        GROUP BY
          u.id,
          u.full_name

        ORDER BY
          assignedTickets DESC,
          u.full_name ASC
      `,
  );

  const performanceReport = rows.map((row) => ({
    agentId: row.agentId,
    agentName: row.agentName,
    assignedTickets: Number(row.assignedTickets || 0),
    resolvedTickets: Number(row.resolvedTickets || 0),
    closedTickets: Number(row.closedTickets || 0),
  }));

  res.status(200).json({
    success: true,
    message: "Agent performance report loaded successfully.",
    data: performanceReport,
  });
});