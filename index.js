
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./src/config/database.js";

import userRoutes from "./src/routes/userRoutes.js";
import eventRoutes from "./src/routes/eventRoutes.js";
import otherRoutes from "./src/routes/otherRoutes.js";
import actionsRoutes from "./src/routes/actionsRoutes.js";

dotenv.config();

const app = express();

// Security and middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// API home
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to My Social Networks API",
    status: "Server is running",
    version: "1.0.0"
  });
});

// Main routes
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api", otherRoutes);
app.use("/api/actions", actionsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Endpoint not found"
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    message: "Internal server error"
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
