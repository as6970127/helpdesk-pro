import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";

export const login = asyncHandler(async (req, res) => {

  const { email, password } = req.body;

  //Find User With Role
  const [users] = await pool.query(
    `select
       u.id,
       u.full_name,
       u.email,
       u.password,
       u.is_active,
       r.role_name
    from users u
    inner join roles r
       on u.role_id = r.id
    where u.email = ?`,
    [email]
  );

  //check user existence
  if (users.length === 0) {
    return res.status(401).json({
      success: false,
      message: "User Not Found"
    });
  }

  const user = users[0];

  //Check active Status
  if (user.is_active !== 1) {
    return res.status(403).json({
      success: false,
      message: "Your Account Is Inactive",
    });
  }

  //Compare Password

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Invalid Password",
    });
  }

  // Prepare User Data For JWT
  const userData = {
    id: user.id,
    email: user.email,
    role: user.role_name,
  };

  // Generate JWT token
  const token = generateToken(userData);

  //Send Response
  res.status(200).json({
    success: true,
    message: "Login Successful",
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role_name,
    },
  });
});
