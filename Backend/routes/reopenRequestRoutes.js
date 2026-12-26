import express from "express";

import {
  requestReopen,
  getReopenRequests,
  approveReopenRequest,
  rejectReopenRequest,
} from "../controllers/reopenRequestController.js";

import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Employee submits a request to reopen their closed ticket.
router.post(
  "/:ticketId/request",
  verifyToken,
  authorizeRoles("Employee"),
  requestReopen,
);

// Admin and Support Agent can view pending requests.
router.get(
  "/",
  verifyToken,
  authorizeRoles("Admin", "Support Agent"),
  getReopenRequests,
);

// Admin and Support Agent can approve a request.
router.patch(
  "/:id/approve",
  verifyToken,
  authorizeRoles("Admin", "Support Agent"),
  approveReopenRequest,
);

// Admin and Support Agent can reject a request.
router.patch(
  "/:id/reject",
  verifyToken,
  authorizeRoles("Admin", "Support Agent"),
  rejectReopenRequest,
);

export default router;
