import express from "express";

import { addComment, editComment, getComments, removeComment } from "../controllers/commentController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all comments for a ticket.
router.get("/:id", verifyToken, getComments);

// Add a comment to a ticket.
router.post("/:id", verifyToken, addComment);

// Update the logged-in user's own comment.
router.patch(
  "/:id",
  verifyToken,
  editComment,
);


// Delete a comment. Only Admin can delete comments.
router.delete(
  "/:id",
  verifyToken,
  removeComment,
);

export default router;
