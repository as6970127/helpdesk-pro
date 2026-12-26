import bcrypt from "bcryptjs";

import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import { buildSearchFilter, combineFilters } from "../utils/queryFilters.js";

import { getPagination, getPaginationData } from "../utils/pagination.js";
import { logActivity } from "../utils/activityLogger.js";

export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);

  const search = req.query.search?.trim() || "";
  const sort = req.query.sort || "newest";

  const roleId = req.query.role || "";

  let searchFilter;

  /*
   * Search by:
   * - Full name
   * - Email
   * - User ID
   *
   * Supports:
   * U001
   * 001
   * 1
   */
  if (/^u\d*$/i.test(search)) {
    const numericPart = search.substring(1);

    searchFilter = {
      clause: `CONCAT('U', LPAD(u.id, 3, '0')) LIKE ?`,
      values: [`U${numericPart}%`],
    };
  } else if (/^\d+$/.test(search)) {
    searchFilter = {
      clause: "u.id = ?",
      values: [Number(search)],
    };
  } else {
    searchFilter = buildSearchFilter(search, ["u.full_name", "u.email"]);
  }

  /*
   * Search + Role filter
   */
  const filters = [searchFilter];

  /* * Role-based user visibility * * Admin: * → Can see all users * * Support Agent: * → Can see only Employees * * Employee: * → Cannot access user list */ if (
    req.user.role === "Employee"
  ) {
    return res
      .status(403)
      .json({
        success: false,
        message: "You Do Not Have Permission To Access This Resource.",
      });
  }
  if (req.user.role === "Support Agent") {
    filters.push({ clause: "r.role_name = ?", values: ["Employee"] });
  }
  
  /* * Admin can see all users. */

  if (roleId !== "") {
    filters.push({
      clause: "u.role_id = ?",
      values: [Number(roleId)],
    });
  }

  const { clause, values } = combineFilters(filters);
  /*
   * Whitelist sorting options.
   *
   * Never directly put req.query.sort into SQL.
   */
  const sortOptions = {
    name_asc: "u.full_name ASC",
    name_desc: "u.full_name DESC",

    newest: "u.created_at DESC",
    oldest: "u.created_at ASC",

    active: "u.is_active DESC, u.full_name ASC",
    inactive: "u.is_active ASC, u.full_name ASC",
  };

  const orderBy = sortOptions[sort] || sortOptions.newest;

  /*
   * Count users
   */

  const [countResult] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM users AS u
      INNER JOIN roles AS r
        ON u.role_id = r.id
      ${clause}
    `,
    values,
  );

  /*
   * Get users
   */
  const [users] = await pool.query(
    `
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.role_id,
        r.role_name AS role,
        u.is_active,
        u.created_at
      FROM users AS u
      INNER JOIN roles AS r
        ON u.role_id = r.id
      ${clause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `,
    [...values, limit, offset],
  );

  const total = Number(countResult[0].total);

  const pagination = getPaginationData(page, limit, total);

  res.status(200).json({
    success: true,
    users,
    pagination,
  });
});

export const createUser = asyncHandler(async (req, res) => {
  const { full_name, email, password, role_id } = req.body;

  // Check whether email already exists
  const [existingUser] = await pool.query(
    `
      SELECT id
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email],
  );

  if (existingUser.length > 0) {
    return res.status(409).json({
      success: false,
      message: "Email already exists.",
    });
  }

  // Check whether role exists
  const [existingRole] = await pool.query(
    `
      SELECT id
      FROM roles
      WHERE id = ?
      LIMIT 1
    `,
    [role_id],
  );

  if (existingRole.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid role.",
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const [result] = await pool.query(
    `
      INSERT INTO users (
        full_name,
        email,
        password,
        role_id,
        is_active
      )
      VALUES (?, ?, ?, ?, 1)
    `,
    [full_name, email, hashedPassword, role_id],
  );

  await logActivity({
    userId: req.user.id,
    targetUserId: result.insertId,
    action: "CREATE_USER",
    description: `Created user ${full_name}.`,
  });

  res.status(201).json({
    success: true,
    message: "User created successfully.",
    user: {
      id: result.insertId,
      full_name,
      email,
      role_id,
      is_active: 1,
    },
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { full_name, email, role_id, is_active } = req.body;

  if (Number(id) === Number(req.user.id)) {
    return res.status(400).json({
      success: false,
      message: "You cannot change your own role or account status.",
    });
  }

  // Check whether user exists
  const [existingUser] = await pool.query(
    `
      SELECT id
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [id],
  );

  if (existingUser.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  // Check whether email belongs to another user
  const [existingEmail] = await pool.query(
    `
      SELECT id
      FROM users
      WHERE email = ?
        AND id != ?
      LIMIT 1
    `,
    [email, id],
  );

  if (existingEmail.length > 0) {
    return res.status(409).json({
      success: false,
      message: "Email already exists.",
    });
  }

  // Check whether role exists
  const [existingRole] = await pool.query(
    `
      SELECT id
      FROM roles
      WHERE id = ?
      LIMIT 1
    `,
    [role_id],
  );

  if (existingRole.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid role.",
    });
  }

  // Update user
  await pool.query(
    `
      UPDATE users
      SET
        full_name = ?,
        email = ?,
        role_id = ?,
        is_active = ?
      WHERE id = ?
    `,
    [full_name, email, role_id, is_active, id],
  );

  await logActivity({
    userId: req.user.id,
    targetUserId: Number(id),
    action: "UPDATE_USER",
    description: `Updated user ${full_name}.`,
  });

  res.status(200).json({
    success: true,
    message: "User updated successfully.",
  });
});


export const updateOwnProfile = asyncHandler(async (req, res) => {
  const { full_name, email } = req.body;

  const [existingUsers] = await pool.query(
    `
      SELECT
        id,
        full_name,
        email
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [req.user.id],
  );

  if (existingUsers.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const [emailUsers] = await pool.query(
    `
      SELECT id
      FROM users
      WHERE email = ?
        AND id != ?
      LIMIT 1
    `,
    [email, req.user.id],
  );

  if (emailUsers.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Email is already in use.",
    });
  }

  await pool.query(
    `
      UPDATE users
      SET
        full_name = ?,
        email = ?
      WHERE id = ?
    `,
    [full_name.trim(), email.trim(), req.user.id],
  );

  res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    user: {
      id: req.user.id,
      full_name: full_name.trim(),
      email: email.trim(),
    },
  });
});


export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;

  if (Number(id) === Number(req.user.id)) {
    return res.status(400).json({
      success: false,
      message: "You cannot change your own account status.",
    });
  }

  // Check whether user exists
  const [existingUser] = await pool.query(
    `
      SELECT
        id,
        full_name,
        is_active
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [id],
  );

  if (existingUser.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  // Prevent changing to the same status
  if (Number(existingUser[0].is_active) === Number(is_active)) {
    return res.status(400).json({
      success: false,
      message: "User already has this status.",
    });
  }

  // Update status
  await pool.query(
    `
      UPDATE users
      SET is_active = ?
      WHERE id = ?
    `,
    [is_active, id],
  );

  const action = Number(is_active) === 1 ? "ACTIVATE_USER" : "DEACTIVATE_USER";

  const statusText = Number(is_active) === 1 ? "activated" : "deactivated";

  // Log activity
  await logActivity({
    userId: req.user.id,
    targetUserId: Number(id),
    action: `${action}`,
    description: `${existingUser[0].full_name} was ${statusText}.`,
  });

  res.status(200).json({
    success: true,
    message: `User ${statusText} successfully.`,
  });
});



export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  // Get the currently logged-in user's password
  const [users] = await pool.query(
    `
      SELECT
        id,
        password
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [req.user.id],
  );

  if (users.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const user = users[0];

  // Verify old password
  const isPasswordValid = await bcrypt.compare(oldPassword, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      success: false,
      message: "Old password is incorrect.",
    });
  }

  // Prevent using the same password
  const isSamePassword = await bcrypt.compare(newPassword, user.password);

  if (isSamePassword) {
    return res.status(400).json({
      success: false,
      message: "New password must be different from the old password.",
    });
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password
  await pool.query(
    `
      UPDATE users
      SET password = ?
      WHERE id = ?
    `,
    [hashedPassword, req.user.id],
  );

  res.status(200).json({
    success: true,
    message: "Password changed successfully.",
  });
});



export const getAssignableUsers = asyncHandler(async (req, res) => {
  
  const [users] = await pool.query(
    ` 
      Select
        u.id,
        u.full_name,
        r.role_name As role
      From users As u
      Inner Join roles As r
        On u.role_id = r.id
      Where u.is_active = 1
        And r.role_name = 'Support Agent'
      Order By u.full_name asc 
    `,
  );

  res.status(200).json({
    success: true,
    users,
  });
});

export const getUserAssignedTickets = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const [users] = await pool.query(
    `
      SELECT id
      FROM users
      WHERE id = ?
    `,
    [id],
  );

  if (users.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const [tickets] = await pool.query(
    `
      SELECT
        t.id,
        t.ticket_code,
        t.subject,
        t.status,
        t.priority,
        t.created_at,
        t.updated_at
      FROM tickets AS t
      WHERE t.assigned_to = ?
      ORDER BY t.created_at DESC
    `,
    [id],
  );

  res.status(200).json({
    success: true,
    message: "User assigned tickets loaded successfully.",
    tickets,
  });
});

