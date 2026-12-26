import express from 'express';
import { authorizeRoles, verifyToken } from "../middleware/authMiddleware.js";
import { assignTicket, createTicket, deleteTicket, getTicketById, getTickets, updateTicketStatus } from '../controllers/ticketController.js';



const router = express.Router();

router.post("/", verifyToken, createTicket);

router.get('/', verifyToken, getTickets);

router.get("/:id", verifyToken, getTicketById);

router.patch("/:id/assign", verifyToken, authorizeRoles("Admin", "Support Agent"), assignTicket);

router.patch(
  "/:id/status",
  verifyToken,
  authorizeRoles("Admin", "Support Agent", "Employee"),
  updateTicketStatus,
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("Admin"),
  deleteTicket,
);


export default router;