import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getHealth = asyncHandler(async (req, res) => {
  const [rows] = await pool.query("SELECT 1 AS database_status");

  res.status(200).json({
    success: true,
    message: "HelpDesk Pro API is healthy",
    database: rows[0].database_status === 1 ? "Connected" : "Disconnected",
  });
});
