import express from "express";

import { changePassword, createUser, getAssignableUsers, getUserAssignedTickets, getUsers, updateOwnProfile, updateUser, updateUserStatus } from "../controllers/userController.js";
import { authorizeRoles, verifyToken } from "../middleware/authMiddleware.js";
import { changePasswordValidator, createUserValidator, updateOwnProfileValidator, updateUserValidator } from "../validators/userValidators.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  authorizeRoles("Admin", "Support Agent"),
  getUsers,
);

router.post(
  "/",
  verifyToken,
  authorizeRoles("Admin"),
  validate(createUserValidator),
  createUser,
);

router.get("/assignable", verifyToken, authorizeRoles("Admin", "Support Agent"), getAssignableUsers);

router.patch(
  "/change-password",
  verifyToken,
  validate(changePasswordValidator),
  changePassword,
);


router.patch(
  "/profile",
  verifyToken,
  validate(updateOwnProfileValidator),
  updateOwnProfile,
);



router.get(
  "/:id/assigned-tickets",
  verifyToken,
  authorizeRoles("Admin", "Support Agent"),
  getUserAssignedTickets,
);

router.put(
  "/:id",
  verifyToken,
  authorizeRoles("Admin"),
  validate(updateUserValidator),
  updateUser,
);

router.patch(
  "/:id/status",
  verifyToken,
  authorizeRoles("Admin"),
  updateUserStatus,
);


export default router;
