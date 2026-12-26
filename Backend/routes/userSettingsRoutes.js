import express from "express";

import {
  getUserSettings,
  updateUserSettings,
} from "../controllers/userSettingsController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, getUserSettings);

router.patch("/", verifyToken, updateUserSettings);

export default router;
