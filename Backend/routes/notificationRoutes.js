import express from "express";

import { getNotifications, markAsRead } from "../controllers/notificationController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get unread notifications for the logged-in user.
router.get("/", verifyToken, getNotifications);

// Mark one notification as read.
router.patch(
  "/:id/read",
  verifyToken,
  markAsRead,
);

export default router;
