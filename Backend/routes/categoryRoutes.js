import express from 'express';
import { authorizeRoles, verifyToken } from '../middleware/authMiddleware.js';
import { createCategory, getCategories, updateCategory, updateCategoryStatus } from '../controllers/categoryController.js';
import { createCategoryValidator } from '../validators/categoryValidators.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', verifyToken, getCategories);

router.post(
  "/",
  verifyToken,
  authorizeRoles("Admin"),
  validate(createCategoryValidator),
  createCategory,
);

router.put(
  "/:id",
  verifyToken,
  authorizeRoles("Admin"),
  validate(createCategoryValidator),
  updateCategory,
);

router.patch(
  "/:id/status",
  verifyToken,
  authorizeRoles("Admin"),
  updateCategoryStatus,
);

export default router;