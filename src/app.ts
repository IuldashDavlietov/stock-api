import express from "express";
import helmet from "helmet";
import cors from 'cors';
import rateLimit from "express-rate-limit";
import authentication from "./middlewares/authentication.middleware";
import errorHandler, { notFound } from "./middlewares/errorHandler.middleware";
import logger from "./middlewares/logger.middleware";
import type { Request,Response } from "express";
import queryHandler from "./middlewares/queryHandler.middleware";
import compression from "compression";
import indexRouter from "./routes/globalRoutes.route";

// import sync from "./src/helpers/sync";

export const app = express();
// Nested Query
app.set("query parser", "extended");


//* Security Middlewares:
// Security Headers:
app.use(helmet())

// Cross-Origin Resource Sharing:
app.use(cors())

// Global Rate Limiting (100 requests per 15 minutes per IP):
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: true,
        message: 'Too many requyest from this API, please try again after 15 minutes'
    }
});

//* Parsers & Request Settings:

// Compress responses:
app.use(compression)
// Accept JSON with payload limit:
app.use(express.json({ limit: '100kb' }));
// Accept URL-encoded bodies:
app.use(express.urlencoded({ extended: true, limit: '100kb' }))
// Nested Query
app.set('query parser', 'extended')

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
        message: "Welcome to StockAPI-app",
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

