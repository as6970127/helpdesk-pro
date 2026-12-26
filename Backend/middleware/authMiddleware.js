import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyToken = asyncHandler(async (req, res, next) => {
  //Get Authorizaton Header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer")) {
    return res.status(401).json({
      success: false,
      message: "Access Denied. Token Requried.",
    }); 
  }

  // Extract token
  const token = authHeader.split(" ")[1];

  let decoded;

  try {
    //Verify Token
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token has expired. Please login again.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }


  //Check user in Database
  const [users] = await pool.query(
    `SELECT
      users.id,
      users.full_name,
      users.email,
      users.role_id,
      users.is_active,
      roles.role_name
   FROM users
   INNER JOIN roles
      ON users.role_id = roles.id
   WHERE users.id = ?`,
    [decoded.id],
  );

  if (users.length === 0) {
    return res.status(401).json({
      success: false,
      message: "User Not Found.",
    });
  }

  const user = users[0];

  //Check Active Status
  if (user.is_active !== 1) {
    return res.status(403).json({
      success: false,
      message: "Your Account Is Inactive.",
    });
  }

  //Attach User Information To Request
  req.user = {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role_id: user.role_id,
    role: user.role_name,
  };

  next();
});


export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: "Authentication Required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You Do Not Have Permission To Access This Resource.",
      });
    }

    next();
  };
};