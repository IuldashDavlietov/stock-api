import { Router } from "express";
import helmet from "helmet";
import redoc from "redoc-express";
import swaggerUi from "swagger-ui-express";
import swaggerJson from "../configs/swagger.json";

const router = Router();


// URL: /documents
// Allow Swagger UI & Redoc assets, inline init scripts, fonts, and web workers under Helmet:
router.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "https:"],
      workerSrc: ["'self'", "blob:"],
      connectSrc: ["'self'", "https:"],
      upgradeInsecureRequests: null,
    },
  }),
);

router.all("/", (req, res) => {
  res.send({
    swagger: "/documents/swagger",
    redoc: "/documents/redoc",
    json: "/documents/json",
  });
});

// JSON:
router.use("/json", (req, res) => {
  res.sendFile(`/src/configs/swagger.json`, { root: "." });
});

// Redoc:
router.use("/redoc", redoc({ specUrl: "/documents/json", title: "API Docs" }));

// Swagger (ensure trailing slash so relative ./swagger-ui-* assets resolve under /documents/swagger/):
router.use("/swagger", (req, res, next) => {
  if (req.path === "/" && !req.originalUrl.split("?")[0]?.endsWith("/")) {
    return res.redirect(`${req.baseUrl}/`);
  }
  next();
});
router.use(
  "/swagger",
  swaggerUi.serve,
  swaggerUi.setup(swaggerJson, { swaggerOptions: { persistAuthorization: true } }),
);

export default router;