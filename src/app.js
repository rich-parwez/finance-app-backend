
import express from "express";
import healthRoutes from "./routes/health.route.js";

// Create Express App
const app = express();

// Middleware
app.use(express.json());

// API Routes
app.use("/api", healthRoutes);

// Main Route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Tickr API!",
        status: "Server is running"
    });
});

export default app;
