import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const seedAdmin = async () => {
  try {
    const [roles] = await pool.query("SELECT id, role_name FROM roles");

    const adminRole = roles.find((role) => role.role_name === "Admin");

    const agentRole = roles.find((role) => role.role_name === "Support Agent");

    const employeeRole = roles.find((role) => role.role_name === "Employee");

    if (!adminRole || !agentRole || !employeeRole) {
      throw new Error("Required roles were not found.");
    }

    const password = await bcrypt.hash("Admin@123", 10);
    const agentPassword = await bcrypt.hash("Agent@123", 10);
    const employeePassword = await bcrypt.hash("Employee@123", 10);

    await pool.query(
      `INSERT INTO users
       (full_name, email, password, role_id, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      ["System Admin", "admin@helpdeskpro.com", password, adminRole.id, 1],
    );

    await pool.query(
      `INSERT INTO users
       (full_name, email, password, role_id, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        "Support Agent",
        "agent@helpdeskpro.com",
        agentPassword,
        agentRole.id,
        1,
      ],
    );

    await pool.query(
      `INSERT INTO users
       (full_name, email, password, role_id, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        "Test Employee",
        "employee@helpdeskpro.com",
        employeePassword,
        employeeRole.id,
        1,
      ],
    );

    console.log("Seed users created successfully.");
  } catch (error) {
    console.error("Seed Error:", error.message);
  } finally {
    await pool.end();
  }
};

seedAdmin();
