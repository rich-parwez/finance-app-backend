import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import healthRoutes from "./routes/health.route.js";
import stockRoutes from "./routes/stock.route.js";
import feedbackRoutes from "./routes/feedback.route.js";

dotenv.config();

const app = express();

// Konfigurasi CORS agar GitHub Pages & Live Server diizinkan
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

// API Routes
app.use("/api", healthRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/feedback", feedbackRoutes);

// Main Route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Tickr API!",
    status: "Server is running",
  });
});

export default app;