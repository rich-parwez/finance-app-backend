import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import stockRoutes from "./routes/stock.route.js";
import feedbackRoutes from "./routes/feedback.route.js";

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = (process.env.ALLOWED_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const cleanOrigin = origin ? origin.replace(/\/$/, "") : "";
      if (!cleanOrigin || allowedOrigins.length === 0 || allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept"],
  })
);

app.use(express.json({ limit: "20kb" }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again in a minute.",
  },
});

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "You have sent too many feedback messages. Please try again in 15 minutes.",
  },
});

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Tickr API!",
    status: "Server is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/stocks", apiLimiter, stockRoutes);
app.use("/api/feedback", feedbackLimiter, feedbackRoutes);

export default app;