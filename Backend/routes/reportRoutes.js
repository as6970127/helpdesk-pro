import express from "express";

import {
  getAgentPerformanceReport,
  getReportSummary,
  getTicketCategoryReport,
  getTicketPriorityReport,
  getTicketStatusReport,
  getTicketTrendReport,
  getUserReport,
} from "../controllers/reportController.js";

import { authorizeRoles, verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/summary",
  verifyToken,
  authorizeRoles("Admin", "Support Agent", "Employee"),
  getReportSummary,
);

router.get(
  "/status",
  verifyToken,
  authorizeRoles("Admin", "Support Agent", "Employee"),
  getTicketStatusReport,
);

router.get(
  "/priority",
  verifyToken,
  authorizeRoles("Admin", "Support Agent", "Employee"),
  getTicketPriorityReport,
);

router.get(
  "/category",
  verifyToken,
  authorizeRoles("Admin", "Support Agent", "Employee"),
  getTicketCategoryReport,
);

router.get(
  "/trend",
  verifyToken,
  authorizeRoles("Admin", "Support Agent", "Employee"),
  getTicketTrendReport,
);

router.get("/users", verifyToken, authorizeRoles("Admin"), getUserReport);

router.get(
  "/agents",
  verifyToken,
  authorizeRoles("Admin"),
  getAgentPerformanceReport,
);

export default router;
