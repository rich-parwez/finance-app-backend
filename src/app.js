import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import stockRoutes from "./routes/stock.route.js";
import feedbackRoutes from "./routes/feedback.route.js";

const app = express();

// Percayai proxy (wajib di Vercel agar IP user terbaca akurat oleh rate limiter)
app.set("trust proxy", 1);

// Bersihkan spasi dan garis miring di akhir URL pada ALLOWED_ORIGIN
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    const cleanOrigin = origin ? origin.replace(/\/$/, "") : "";
    if (!cleanOrigin || allowedOrigins.length === 0 || allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }
    // Kembalikan false (bukan new Error) agar Express tidak crash 500 saat preflight
    return callback(null, false);
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Accept"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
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

// Routes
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