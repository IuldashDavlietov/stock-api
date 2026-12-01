import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./configs/env";
import authentication from "./middlewares/authentication";
import errorHandler, { notFound } from "./middlewares/errorHandler";
import logger from "./middlewares/logger";
import queryHandler from "./middlewares/queryHandler";
import { indexRouter } from "./routes/index.route";
import compression from 'compression';

export const app = express();

//* Security Middlewares:
// Security Headers:
app.use(helmet());

// Cross-Origin Resource Sharing:
app.use(cors());

// Global Rate Limiting (100 requests per 15 minutes per IP):
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: true,
    message: "Too many requests from this IP, please try again after 15 minutes.",
  },
});
app.use(limiter);

//* Parsers & Request Settings:

// Compress responses:
app.use(compression());

// Accept JSON with payload limit:
app.use(express.json({ limit: "100kb" }));

// Accept URL-encoded bodies:
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// Nested Query
app.set("query parser", "extended");

//* Custom Application Middlewares:

// Check Authentication:
app.use(authentication);

// Run Logger:
app.use(logger);

// Query Handler
app.use(queryHandler);


//* System & Information Endpoints:

// Health Check Endpoint (Monitoring & Container Probes):
app.get("/health", (req: Request, res: Response) => {
  res.status(200).send({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// HomePath:
app.all("/", (req, res) => {
  res.send({
    error: false,
    message: "Welcome to STOCK MANAGEMENT SYSTEM API",
    documents: {
      swagger: "/documents/swagger",
      redoc: "/documents/redoc",
      json: "/documents/json",
    },
    user: req.user,
  });
});

//* API Routes:
app.use(indexRouter);

//* Error Handling:

// not Found
app.use(notFound)

// errorHandler:
app.use(errorHandler);