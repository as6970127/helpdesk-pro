import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/db.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import userSettingsRoutes from "./routes/userSettingsRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import reopenRequestRoutes from "./routes/reopenRequestRoutes.js"
import notificationRoutes from "./routes/notificationRoutes.js"


dotenv.config();

const app = express();

//Middleware
app.use(cors());
app.use(express.json());


// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/users", userRoutes);
app.use("/api/user-settings", userSettingsRoutes);
app.use("/api/reopen-requests", reopenRequestRoutes);
app.use("/api/notifications", notificationRoutes);




// Test route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: "HelpDesk Pro Server is Running"
  });
});


const testdatabaseConnection = async () => {
 try {
   const connection = await pool.getConnection();

   console.log("MySql Database Connected Successfully");

   connection.release();

 } catch (error) {
  console.log("MySQL Database Connection Failed:", error.message);
 }
}

testdatabaseConnection();

// Global error middleware
app.use(errorMiddleware);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`HelpDesk Pro Server running at http://localhost:${PORT}`);
});