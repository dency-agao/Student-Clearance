import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import env from "./config/environment.js";

// Routes
import authRoutes        from "./routes/auth.routes.js";
import studentRoutes     from "./routes/student.routes.js";
import departmentRoutes  from "./routes/department.routes.js";
import clearanceRoutes   from "./routes/clearance.routes.js";
import approvalRoutes    from "./routes/approval.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import documentRoutes    from "./routes/document.routes.js";
import certificateRoutes from "./routes/certificate.routes.js";
import reportRoutes      from "./routes/report.routes.js";
import adminRoutes       from "./routes/admin.routes.js";
import registrarRoutes   from "./routes/registrar.routes.js";

// Middleware
import errorHandler from "./middleware/errorHandler.js";
import { generalLimiter } from "./middleware/rateLimiter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ── Security headers ──────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ── CORS ──────────────────────────────────────────────
app.use(
  cors({
    origin: [env.cors.frontendUrl, "http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ── Request logging ───────────────────────────────────
if (env.nodeEnv !== "test") {
  app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));
}

// ── Body parsers ──────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Static files for uploaded documents ───────────────
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), { dotfiles: "deny" })
);

// ── Rate limiting ─────────────────────────────────────
app.use("/api", generalLimiter);

// ── Health check ──────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ClearCampus API is running.",
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ────────────────────────────────────────
app.use("/api/auth",          authRoutes);
app.use("/api/students",      studentRoutes);
app.use("/api/departments",   departmentRoutes);
app.use("/api/clearance",     clearanceRoutes);
app.use("/api/approvals",     approvalRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/documents",     documentRoutes);
app.use("/api/certificates",  certificateRoutes);
app.use("/api/reports",       reportRoutes);
app.use("/api/admin",         adminRoutes);
app.use("/api/registrar",     registrarRoutes);

// ── 404 handler ───────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ── Centralized error handler ─────────────────────────
app.use(errorHandler);

export default app;
