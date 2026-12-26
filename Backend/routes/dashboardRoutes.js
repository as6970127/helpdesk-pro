import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { getDashboardStats, getRecentActivity, getRecentTickets } from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/stats', verifyToken, getDashboardStats);
router.get('/recent-tickets', verifyToken, getRecentTickets);
router.get('/recent-activity', verifyToken, getRecentActivity);

export default router;