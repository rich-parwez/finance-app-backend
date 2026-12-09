import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import stockRoutes from "./routes/stock.route.js";
import feedbackRoutes from "./routes/feedback.route.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Percayai proxy (wajib saat deploy ke Render/Railway agar IP user terbaca akurat)
app.set("trust proxy", 1);

// Kunci CORS hanya untuk domain frontend yang diizinkan
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Izinkan request tanpa origin (misal Postman/health check) atau origin yang terdaftar
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "20kb" }));

// Rate limit umum untuk data saham (maks 45 request per menit per IP)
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

// Rate limit ketat untuk form feedback (maks 3 pesan per 15 menit per IP)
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

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/stocks", apiLimiter, stockRoutes);
app.use("/api/feedback", feedbackLimiter, feedbackRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});