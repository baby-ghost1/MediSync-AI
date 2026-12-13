import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import rateLimit from "express-rate-limit";
import hpp from "hpp";

import { Router } from "express";
import routes from "./routes/index.js";

import {
  auth,
  notFound,
  errorHandler,
  requestId,
  auditLogger,
} from "./middleware/index.js";

import { ERROR_CODES } from "./utils/errorCodes.js";

import logger, { stream } from "./services/logger.service.js";

const app = express();

/* ==========================================
   Request Id (first, so everything can use it)
========================================= */

app.use(requestId);

/* ==========================================
   Security Middleware
========================================= */

const DEFAULT_ALLOWED_ORIGINS = [
  "https://app-medisync.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      const envOrigins = process.env.CLIENT_URL?.split(",").map((o) => o.trim()) || [];
      const allowed = [...new Set([...DEFAULT_ALLOWED_ORIGINS, ...envOrigins])];
      if (!origin || allowed.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        // Swagger UI requires inline scripts; everything else stays locked down.
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:", "res.cloudinary.com", "https://via.placeholder.com"],
        connectSrc: ["'self'", ...(process.env.CLIENT_URL?.split(",").map((o) => o.trim()) || []), "https://res.cloudinary.com"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(compression());
app.use(cookieParser());

// Rate limiting (disabled in tests to keep integration tests deterministic)
if (process.env.NODE_ENV !== "test") {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, code: ERROR_CODES.RATE_LIMITED, message: "Too many requests, try again later." },
  });
  app.use("/api", limiter);

  // Auth rate limiter (stricter)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { success: false, code: ERROR_CODES.RATE_LIMITED, message: "Too many auth attempts, try again later." },
  });
  app.use("/api/auth", authLimiter);

  // AI endpoints are expensive: limit per user/IP
  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, code: ERROR_CODES.RATE_LIMITED, message: "AI rate limit exceeded, please slow down." },
  });
  app.use("/api/ai", aiLimiter);
}

// Custom sanitization middleware (Express v5 compatible)
import sanitize from "./middleware/sanitize.js";
app.use(sanitize());

// Prevent parameter pollution
app.use(hpp());

const uploadsRouter = Router();
uploadsRouter.use(auth);
uploadsRouter.use(
  express.static(
    path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "uploads"
    )
  )
);
app.use("/uploads", uploadsRouter);

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// HTTP request logging (includes request id for correlation)
morgan.token("request-id", (req) => req.id);

if (process.env.NODE_ENV !== "production") {
  app.use(morgan(":method :url :status :response-time ms - :request-id", { stream }));
} else {
  app.use(morgan("combined", { stream }));
}

// Audit trail for sensitive actions
app.use(auditLogger);

/* ==========================================
   Swagger API Documentation
========================================= */

import { swaggerSpec, swaggerUi } from "./config/swagger.js";

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: ".swagger-ui .topbar { display: none }",
  customSiteTitle: "MediSync AI API Docs",
}));

app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

/* ==========================================
   Health Check
========================================= */

app.get("/", (req, res) => {
  res.json({
    success: true,
    name: "MediSync AI API",
    version: "1.0.0",
    status: "Running",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    uptime: process.uptime(),
    timestamp: new Date(),
    requestId: req.id,
  });
});

app.get("/ready", async (req, res) => {
  try {
    const mongoose = (await import("mongoose")).default;
    const dbReady = mongoose.connection.readyState === 1;

    if (!dbReady) {
      return res.status(503).json({ success: false, status: "not-ready", database: "disconnected" });
    }

    res.status(200).json({ success: true, status: "ready", database: "connected" });
  } catch (error) {
    logger.error("Readiness check failed:", error?.message || error);
    res.status(503).json({ success: false, status: "not-ready" });
  }
});

/* ==========================================
   API Routes
========================================= */

app.use("/api", routes);

// Versioned alias - new clients should target /api/v1
app.use("/api/v1", routes);

/* ==========================================
   Error Handling
========================================= */

app.use(notFound);

app.use(errorHandler);

export default app;
