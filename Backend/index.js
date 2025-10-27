import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoutes from "./routes/user.routes.js";
import storeRoutes from "./routes/store.route.js";
import cartRoutes from "./routes/cart.route.js";
import requestRoutes from "./routes/requests.route.js";
import projectRoutes from "./routes/project.route.js";

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// CORS Configuration
const corsOptions = {
  origin: "http://localhost:5173", // Frontend origin
  credentials: true,               // Allow cookies and credentials
};
app.use(cors(corsOptions));




// Routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/store", storeRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/users/requests", requestRoutes);
app.use("/api/v1/projects", projectRoutes); // Project routes

// Start Server 

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  connectDB(); // Ensure DB connection is established
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
