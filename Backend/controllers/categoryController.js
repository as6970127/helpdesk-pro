import pool from "../config/db.js";
import { logActivity } from "../utils/activityLogger.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";
import { buildExactFilters, buildSearchFilter, combineFilters } from "../utils/queryFilters.js";

export const getCategories = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);

  const {
    search = "",
    status = "",
    sort = "newest",
    activeOnly = "",
  } = req.query;

  const searchFilter = buildSearchFilter(search, [
    "CONCAT('CAT', LPAD(c.id, 3, '0'))",
    "c.name",
    "c.description",
  ]);

  const exactFilter = buildExactFilters({
    "c.is_active": activeOnly === "true" ? 1 : status,
  });

  const filters = combineFilters([searchFilter, exactFilter]);

  const sortOptions = {
    newest: "c.created_at DESC",
    oldest: "c.created_at ASC",
    name_az: "c.name ASC",
    name_za: "c.name DESC",
  };

  const orderBy = sortOptions[sort] || sortOptions.newest;

  const [countResult] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM categories AS c
      ${filters.clause}
    `,
    filters.values,
  );

  const total = Number(countResult[0].total || 0);

  const [categories] = await pool.query(
    `
      SELECT
        c.id,
        c.name,
        c.description,
        c.is_active,
        c.created_by,
        creator.full_name AS created_by_name,
        c.updated_by,
        updater.full_name AS updated_by_name,
        c.created_at,
        c.updated_at
      FROM categories AS c
      LEFT JOIN users AS creator
        ON c.created_by = creator.id
      LEFT JOIN users AS updater
        ON c.updated_by = updater.id
      ${filters.clause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `,
    [...filters.values, limit, offset],
  );

  const pagination = getPaginationData(page, limit, total);

  res.status(200).json({
    success: true,
    message: "Categories loaded successfully.",
    categories,
    pagination,
  });
});



export const createCategory = asyncHandler(async (req, res) => {
  const { name, description = "" } = req.body;

  const [result] = await pool.query(
    `
      INSERT INTO categories (
        name,
        description,
        created_by,
        updated_by
      )
      VALUES (?, ?, ?, ?)
    `,
    [name.trim(), description.trim(), req.user.id, req.user.id],
  );

  await logActivity({
    categoryId: result.insertId,
    userId: req.user.id,
    action: "Category Created",
    description: `Category "${name.trim()}" was created.`,
  });

  res.status(201).json({
    success: true,
    message: "Category created successfully.",
    category: {
      id: result.insertId,
      name: name.trim(),
      description: description.trim(),
      is_active: 1,
    },
  });
});



export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description = "" } = req.body;

  const [result] = await pool.query(
    `
      UPDATE categories
      SET
        name = ?,
        description = ?,
        updated_by = ?
      WHERE id = ?
    `,
    [name.trim(), description.trim(), req.user.id, id],
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({
      success: false,
      message: "Category not found.",
    });
  }

  await logActivity({
    categoryId: id,
    userId: req.user.id,
    action: "Category Updated",
    description: `Category "${name.trim()}" was updated.`,
  });

  res.status(200).json({
    success: true,
    message: "Category updated successfully.",
  });
});



export const updateCategoryStatus = async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;

  const active = is_active ? 1 : 0;

  try {
    const [result] = await pool.query(
      `
      UPDATE categories
      SET
        is_active = ?,
        updated_by = ?
      WHERE id = ?
    `,
      [active, req.user.id, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    await logActivity({
      categoryId: id,
      userId: req.user.id,
      action: active ? "Category Activated" : "Category Deactivated",
      description: active
        ? "Category was activated."
        : "Category was deactivated.",
    });

    res.status(200).json({
      success: true,
      message: active
        ? "Category activated successfully."
        : "Category deactivated successfully.",
    });
  } catch (error) {
    console.error("Update Category Status Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update category status.",
    });
  }
};

//   const [result] = await pool.query(
//     `
//       UPDATE categories
//       SET
//         is_active = ?,
//         updated_by = ?
//       WHERE id = ?
//     `,
//     [active, req.user.id, id],
//   );

//   if (result.affectedRows === 0) {
//     return res.status(404).json({
//       success: false,
//       message: "Category not found.",
//     });
//   }

//   await logActivity({
//     categoryId: id,
//     userId: req.user.id,
//     action: active ? "Category Activated" : "Category Deactivated",
//     description: active
//       ? "Category was activated."
//       : "Category was deactivated.",
//   });

//   res.status(200).json({
//     success: true,
//     message: active
//       ? "Category activated successfully."
//       : "Category deactivated successfully.",
//   });
// });

