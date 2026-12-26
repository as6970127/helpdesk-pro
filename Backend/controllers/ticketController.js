import pool from "../config/db.js";
import { createNotification } from "../services/notificationService.js";
import { logActivity } from "../utils/activityLogger.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";
import {
  buildExactFilters,
  buildSearchFilter,
  combineFilters,
} from "../utils/queryFilters.js";


export const getTicketById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let accessFilter = "";
  let accessValues = [id];

  if (req.user.role === "Support Agent") {
    accessFilter = ``,
    accessValues.push([]);

  }


  if (req.user.role === "Employee") {
    accessFilter = `
      AND (
        tickets.created_by = ?
      )
    `;

    accessValues.push(req.user.id, req.user.id);
  }

  const [tickets] = await pool.query(
    `
      SELECT
        tickets.id,
        tickets.ticket_code,
        tickets.subject,
        tickets.description,
        tickets.priority,
        tickets.status,
        tickets.created_by,
        tickets.assigned_to,
        tickets.assigned_by,
        tickets.created_at,
        tickets.updated_at,

        categories.name AS category_name,

        creator.full_name AS created_by_name,

        assignee.full_name AS assigned_to_name,

        assigner.full_name AS assigned_by_name

      FROM tickets

      INNER JOIN categories
        ON tickets.category_id = categories.id

      INNER JOIN users AS creator
        ON tickets.created_by = creator.id

      LEFT JOIN users AS assignee
        ON tickets.assigned_to = assignee.id

      LEFT JOIN users AS assigner
        ON tickets.assigned_by = assigner.id

      WHERE tickets.id = ?
      ${accessFilter}
    `,
    accessValues,
  );

  if (tickets.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found.",
    });
  }

  res.status(200).json({
    success: true,
    ticket: tickets[0],
  });
});


// export const assignTicket = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   const { assigned_to } = req.body;

//   //validate assignee
//   if (!assigned_to) {
//     return res.status(400).json({
//       success: false,
//       message: "Please select a user to assign the ticket.",
//     });
//   }

//   // Check whether ticket exists
//   let ticketAccessFilter = "";
//   let ticketAccessValues = [id];

//   if (req.user.role === "Support Agent") {
//     ticketAccessFilter = `
//     AND (
//       created_by = ?
//       OR assigned_to = ?
//       OR assigned_by = ?
//       OR assigned_to IS NULL
//     )
//   `;

//     ticketAccessValues.push(req.user.id, req.user.id, req.user.id);
//   }

//   const [tickets] = await pool.query(
//     `
//     SELECT
//       id,
//       ticket_code,
//       subject,
//       assigned_to
//     FROM tickets
//     WHERE id = ?
//     ${ticketAccessFilter}
//     LIMIT 1
//   `,
//     ticketAccessValues,
//   );

//   if (tickets.length === 0) {
//     return res.status(404).json({
//       success: false,
//       message: "Ticket not found.",
//     });
//   }

//   const ticket = tickets[0];

//   // Allow unassigning the ticket
//   if (assigned_to === null || assigned_to === undefined || assigned_to === "") {
//     await pool.query(
//       `
//           UPDATE tickets
//           SET assigned_to = NULL,
//               assigned_by = NULL
//           WHERE id = ?
//         `,
//       [id],
//     );

//     await logActivity({
//       ticketId: Number(id),
//       userId: req.user.id,
//       action: "Ticket Unassigned",
//       description: `Unassigned ticket ${ticket.ticket_code}: ${ticket.subject}`,
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Ticket unassigned successfully.",
//     });
//   }

//   // Check whether assigned user exists,
//   // is active and has an assignable role
//   const [users] = await pool.query(
//     `
//         SELECT
//           u.id,
//           u.full_name,
//           r.role_name AS role
//         FROM users AS u
//         INNER JOIN roles AS r
//           ON u.role_id = r.id
//         WHERE u.id = ?
//           AND u.is_active = 1
//           AND r.role_name IN ('Support Agent', 'Employee')
//         LIMIT 1
//       `,
//     [assigned_to],
//   );

//   if (users.length === 0) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid or inactive assignee.",
//     });
//   }

//   const assignee = users[0];

//   // Update ticket assignment
//   await pool.query(
//     `
//         UPDATE tickets
//         SET assigned_to = ?,
//             assigned_by = ?
//         WHERE id = ?
//       `,
//     [assignee.id, req.user.id, id],
//   );

//   // Get assigning user's information
//   const [assigner] = await pool.query(
//     `
//     SELECT
//       id,
//       full_name
//     FROM users
//     WHERE id = ?
//     LIMIT 1
//   `,
//     [req.user.id],
//   );

//   await logActivity({
//     ticketId: Number(id),
//     userId: req.user.id,
//     action: "Ticket Assigned",
//     description: `Assigned ${ticket.ticket_code} to ${assignee.full_name}.`,
//   });

//   res.status(200).json({
//     success: true,
//     message: "Ticket assigned successfully.",
//     assignment: {
//       ticket_id: Number(id),
//       assigned_to: assignee.id,
//       assigned_to_name: assignee.full_name,
//       assigned_to_role: assignee.role,
//       assigned_by: req.user.id,
//       assigned_by_name: assigner[0]?.full_name || "",
//     },
//   });
// });

export const assignTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { assigned_to } = req.body;

  // ---------------------------------------------------------
  // 1. Check whether the ticket exists
  // ---------------------------------------------------------

  const [tickets] = await pool.query(
    `
      SELECT
        id,
        ticket_code,
        subject,
        assigned_to
      FROM tickets
      WHERE id = ?
      LIMIT 1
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

  // ---------------------------------------------------------
  // 2. Support Agent permission
  //
  // A Support Agent can:
  // - Assign an unassigned ticket.
  // - Reassign a ticket currently assigned to themselves.
  //
  // A Support Agent cannot:
  // - Reassign another Support Agent's ticket.
  // ---------------------------------------------------------

  if (req.user.role === "Support Agent") {
    const isUnassigned = ticket.assigned_to === null;
    const isCurrentlyAssignedToMe = ticket.assigned_to === req.user.id;

    if (!isUnassigned && !isCurrentlyAssignedToMe) {
      return res.status(403).json({
        success: false,
        message: "You Do Not Have Permission To Reassign This Ticket.",
      });
    }
  }

  // ---------------------------------------------------------
  // 3. Handle unassign
  // ---------------------------------------------------------

  if (assigned_to === null || assigned_to === undefined || assigned_to === "") {
    // Notify the current assignee before removing the assignment.
    if (ticket.assigned_to !== null) {
      await createNotification({
        userId: ticket.assigned_to,
        ticketId: Number(id),
        type: "Ticket Unassigned",
        title: "Ticket Unassigned",
        message: `${ticket.ticket_code} has been unassigned from you.`,
      });
    }

    await pool.query(
      `
        UPDATE tickets
        SET assigned_to = NULL,
            assigned_by = NULL
        WHERE id = ?
      `,
      [id],
    );

    await logActivity({
      ticketId: Number(id),
      userId: req.user.id,
      action: "Ticket Unassigned",
      description: `Unassigned ticket ${ticket.ticket_code}: ${ticket.subject}.`,
    });

    return res.status(200).json({
      success: true,
      message: "Ticket unassigned successfully.",
      assignment: {
        ticket_id: Number(id),
        assigned_to: null,
        assigned_to_name: "",
        assigned_by: null,
        assigned_by_name: "",
      },
    });
  }

  // ---------------------------------------------------------
  // 4. Only active Support Agents can be assigned tickets
  // ---------------------------------------------------------

  const [users] = await pool.query(
    `
      SELECT
        u.id,
        u.full_name,
        r.role_name AS role
      FROM users AS u
      INNER JOIN roles AS r
        ON u.role_id = r.id
      WHERE u.id = ?
        AND u.is_active = 1
        AND r.role_name = 'Support Agent'
      LIMIT 1
    `,
    [assigned_to],
  );

  if (users.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid or inactive Support Agent.",
    });
  }

  const assignee = users[0];

  // ---------------------------------------------------------
  // 5. Get current user's information
  // ---------------------------------------------------------

  const [assigner] = await pool.query(
    `
      SELECT
        id,
        full_name
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [req.user.id],
  );

  // ---------------------------------------------------------
  // 6. Determine whether this is Assign or Reassign
  // ---------------------------------------------------------

  const isReassignment = ticket.assigned_to !== null;

  let action;
  let description;

  if (isReassignment) {
    // Get the previous Support Agent's name for the activity log.
    const [previousAssignee] = await pool.query(
      `
        SELECT full_name
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [ticket.assigned_to],
    );

    const previousAssigneeName =
      previousAssignee[0]?.full_name || "Unknown Agent";

    action = "Ticket Reassigned";

    description =
      `Reassigned ${ticket.ticket_code} from ` +
      `${previousAssigneeName} to ${assignee.full_name}.`;
  } else {
    action = "Ticket Assigned";

    description = `Assigned ${ticket.ticket_code} to ${assignee.full_name}.`;
  }

  // ---------------------------------------------------------
  // 7. Update ticket assignment
  // ---------------------------------------------------------

  await pool.query(
    `
      UPDATE tickets
      SET assigned_to = ?,
          assigned_by = ?
      WHERE id = ?
    `,
    [assignee.id, req.user.id, id],
  );

  // Notify the newly assigned Support Agent.
  await createNotification({
    userId: assignee.id,
    ticketId: Number(id),
    type: isReassignment ? "Ticket Reassigned" : "Ticket Assigned",
    title: isReassignment ? "Ticket Reassigned" : "New Ticket Assigned",
    message: isReassignment
      ? `${ticket.ticket_code} has been reassigned to you.`
      : `${ticket.ticket_code} has been assigned to you.`,
  });

  // ---------------------------------------------------------
  // 8. Record assignment activity
  // ---------------------------------------------------------

  await logActivity({
    ticketId: Number(id),
    userId: req.user.id,
    action,
    description,
  });

  // ---------------------------------------------------------
  // 9. Return updated assignment information
  // ---------------------------------------------------------

  res.status(200).json({
    success: true,
    message: isReassignment
      ? "Ticket reassigned successfully."
      : "Ticket assigned successfully.",
    assignment: {
      ticket_id: Number(id),
      assigned_to: assignee.id,
      assigned_to_name: assignee.full_name,
      assigned_to_role: assignee.role,
      assigned_by: req.user.id,
      assigned_by_name: assigner[0]?.full_name || "",
    },
  });
});


export const createTicket = asyncHandler(async (req, res) => {
  const { subject, description, category_id, priority } = req.body;

  const createdBy = req.user.id;

  const [result] = await pool.query(
    `
        Insert Into tickets (
          ticket_code,
          subject,
          description,
          category_id,
          priority,
          status,
          created_by
        )
        Values (?, ?, ?, ?, ?, 'Open', ?)
      `,
    [
      "TEMP",
      subject,
      description,
      category_id,
      priority || "Medium",
      createdBy,
    ],
  );
  const ticketId = result.insertId;

  const ticketCode = `TKT${String(ticketId).padStart(3, "0")}`;

  await pool.query(
    ` 
        Update tickets
        Set ticket_code = ?
        Where id = ?
      `,
    [ticketCode, ticketId],
  );

  await logActivity({
    ticketId,
    userId: createdBy,
    action: "Ticket Created",
    description: `Created ticket ${ticketCode}: ${subject}`,
  });

  // Notify all active Support Agents and Admins about the new ticket.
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
      ticketId: ticketId,
      type: "New Ticket Created",
      title: "New Ticket Created",
      message: `${ticketCode} has been created and needs attention.`,
    });
  }

  res.status(201).json({
    success: true,

    message: "Ticket Created Successfully.",
    ticket: {
      id: ticketId,
      ticket_code: ticketCode,
      subject,
      description,
      category_id,
      priority: priority || "Medium",
      status: "Open",
      created_by: createdBy,
    },
  });
});


export const getTickets = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);

  const { search = "", status = "", priority = "", category = "" } = req.query;

  const assignment = req.query.assignment || "";

  const sortOptions = {
    newest: "t.created_at DESC",
    oldest: "t.created_at ASC",
    priority_high: `
    FIELD(t.priority, 'Urgent', 'High', 'Medium', 'Low')
  `,
    priority_low: `
    FIELD(t.priority, 'Low', 'Medium', 'High', 'Urgent')
  `,
  };

  const searchFilter = buildSearchFilter(search, [
    "t.ticket_code",
    "t.subject",
  ]);

  const exactFilter = buildExactFilters({
    "t.status": status,
    "t.priority": priority,
    "t.category_id": category,
  });


  // Role-based ticket visibility
  let accessFilter = {
    clause: "",
    values: [],
  };

  if (req.user.role === "Support Agent") {
    // Support Agents can see every ticket.
    // Modification permissions are handled separately by each action.
    accessFilter = {
      clause: "",
      values: [],
    };
  }


  if (req.user.role === "Employee") {
    accessFilter = {
      clause: `t.created_by = ?`,
      values: [req.user.id],
    };
  }

  let assignmentFilter = {
    clause: "",
    values: [],
  };

  if (assignment === "assigned") {
    assignmentFilter = {
      clause: "t.assigned_to IS NOT NULL",
      values: [],
    };
  }

  if (assignment === "unassigned") {
    assignmentFilter = {
      clause: "t.assigned_to IS NULL",
      values: [],
    };
  }

  
  const filters = combineFilters([accessFilter, searchFilter, exactFilter, assignmentFilter,]);

  const [countResult] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM tickets AS t
      ${filters.clause}
    `,
    filters.values,
  );

  const sort = req.query.sort || "newest";

  const orderBy = sortOptions[sort] || sortOptions.newest;

  const total = Number(countResult[0].total || 0);

  const [tickets] = await pool.query(
    `
    SELECT
      t.id,
      t.ticket_code,
      t.subject,
      t.description,
      t.category_id,
      c.name AS category_name,
      t.priority,
      t.status,
      t.created_by,
      creator.full_name AS created_by_name,
      t.assigned_to,
      t.assigned_by,
      assignee.full_name AS assigned_to_name,
      t.created_at,
      t.updated_at
    FROM tickets AS t
    INNER JOIN categories AS c
      ON t.category_id = c.id
    INNER JOIN users AS creator
      ON t.created_by = creator.id
    LEFT JOIN users AS assignee
      ON t.assigned_to = assignee.id
    ${filters.clause}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
    `,
    [...filters.values, limit, offset],
  );

  const pagination = getPaginationData(page, limit, total);

  res.status(200).json({
    success: true,
    message: "Tickets Loaded Successfully.",
    tickets,
    pagination,
  });
});




export const updateTicketStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ["Open", "In Progress", "Resolved", "Closed"];

  //Validate Requested Status
  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid Ticket Status.",
    });
  }

  //Get Current Ticket
  const [tickets] = await pool.query(
    `
      SELECT
        id,
        ticket_code,
        subject,
        status,
        created_by,
        assigned_to
      FROM tickets
      WHERE id = ?
      LIMIT 1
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

  const currentStatus = ticket.status;

  // Prevent updating to the same status.
  if (currentStatus === status) {
    return res.status(400).json({
      success: false,
      message: `Ticket is already ${status}.`,
    });
  }

  // ---------------------------------------------------------
  // Employee
  //
  // Employee cannot move the ticket through the normal
  // support workflow.
  //
  // Employee can only confirm a Resolved ticket and close it.
  // ---------------------------------------------------------

  if (req.user.role === "Employee") {
    const canAccess = ticket.created_by === req.user.id;

    if (!canAccess) {
      return res.status(403).json({
        success: false,
        message: "You Do Not Have Permission To Update This Ticket.",
      });
    }

    // Employee can only close a ticket that Support has resolved.
    if (currentStatus !== "Resolved" || status !== "Closed") {
      return res.status(403).json({
        success: false,
        message: "Employees Can Only Close Tickets That Have Been Resolved.",
      });
    }
  }

  // ---------------------------------------------------------
  // Support Agent
  //
  // Only the currently assigned Support Agent can work on
  // an assigned ticket.
  //
  // Unassigned tickets can be moved to In Progress only
  // after assignment.
  // ---------------------------------------------------------

  if (req.user.role === "Support Agent") {
    const isAssignedToMe = ticket.assigned_to === req.user.id;

    if (!isAssignedToMe) {
      return res.status(403).json({
        success: false,
        message: "Only The Assigned Support Agent Can Update This Ticket.",
      });
    }

    // Support Agent workflow:
    // Open → In Progress
    // In Progress → Resolved
    if (
      !(
        (currentStatus === "Open" && status === "In Progress") ||
        (currentStatus === "In Progress" && status === "Resolved")
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Support Agents Can Only Move Tickets From Open To In Progress Or In Progress To Resolved.",
      });
    }
  }

  // Update ticket status.
  await pool.query(
    `
      UPDATE tickets
      SET status = ?
      WHERE id = ?
    `,
    [status, id],
  );

  // Notify the employee who created the ticket.
  await createNotification({
    userId: ticket.created_by,
    ticketId: Number(id),
    type: "Ticket Status Updated",
    title: "Ticket Status Updated",
    message: `${ticket.ticket_code} status changed from ${currentStatus} to ${status}.`,
  });


  // Record status-change activity.
  await logActivity({
    ticketId: Number(id),
    userId: req.user.id,
    action: "Ticket Status Updated",
    description: `Updated ${ticket.ticket_code} status from ${currentStatus} to ${status}.`,
  });

  res.status(200).json({
    success: true,
    message: "Ticket status updated successfully.",
  });
});



export const deleteTicket = asyncHandler(async (req, res) => {
  // Only Admin can delete tickets.
  if (req.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "Only Admin can delete tickets.",
    });
  }

  const { id } = req.params;

  const [tickets] = await pool.query(
    `
    SELECT
      ticket_code,
      subject,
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

  await pool.query(
    `
      DELETE FROM tickets
      WHERE id = ?
      `,
    [id],
  );

  // Notify the employee who created the ticket.
  await createNotification({
    userId: ticket.created_by,
    ticketId: null,
    type: "Ticket Deleted",
    title: "Ticket Deleted",
    message: `${ticket.ticket_code} has been deleted by an Admin.`,
  });

  // Notify the current assignee if the ticket was assigned.
  // Do not send a duplicate notification if the creator is also the assignee.
  if (
    ticket.assigned_to !== null &&
    Number(ticket.assigned_to) !== Number(ticket.created_by)
  ) {
    await createNotification({
      userId: ticket.assigned_to,
      ticketId: null,
      type: "Ticket Deleted",
      title: "Ticket Deleted",
      message: `${ticket.ticket_code} has been deleted by an Admin.`,
    });
  }

  await logActivity({
    ticketId: null,
    userId: req.user.id,
    action: "Ticket Deleted",
    description: `Deleted ticket ${ticket.ticket_code}: ${ticket.subject}`,
  });

  res.status(200).json({
    success: true,
    message: "Ticket deleted successfully.",
  });
});
