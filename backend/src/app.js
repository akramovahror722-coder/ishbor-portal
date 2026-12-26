import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { getDb } from "./db.js";
import { optionalAuth } from "./middleware/auth.js";
import { apiNotFound, errorHandler } from "./middleware/error.js";
import { authRouter } from "./routes/auth.js";
import { employerRouter } from "./routes/employer.js";
import { jobsRouter } from "./routes/jobs.js";
import { metaRouter } from "./routes/meta.js";
import { profileRouter } from "./routes/profile.js";
import { seekerRouter } from "./routes/seeker.js";

export function createApp() {
  // Ma'lumotlar bazasini ochamiz (bo'sh bo'lsa demo ma'lumotlar bilan to'ldiriladi).
  getDb();

  const app = express();

  // Render kabi proxy orqasida ishlaganda haqiqiy IP va secure cookie uchun.
  if (config.isProd) app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy: config.isProd
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
              fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
              imgSrc: ["'self'", "data:", "https:"],
              connectSrc: ["'self'"],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
              formAction: ["'self'"],
              frameAncestors: ["'none'"],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use(optionalAuth);

  // ---- API ----
  app.get("/api/health", (req, res) => {
    res.json({ ok: true, time: new Date().toISOString() });
  });

  app.use("/api/meta", metaRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/jobs", jobsRouter);
  app.use("/api/seeker", seekerRouter);
  app.use("/api/employer", employerRouter);
  app.use("/api/profile", profileRouter);
  app.use("/api", apiNotFound);

  // ---- Frontend (production build) ----
  const indexHtml = path.join(config.frontendDist, "index.html");
  if (fs.existsSync(indexHtml)) {
    app.use(
      express.static(config.frontendDist, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      })
    );

    // SPA fallback: /api bo'lmagan barcha GET so'rovlari index.html ga yuboriladi.
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(indexHtml);
    });
  } else {
    app.use((req, res) => {
      res
        .status(404)
        .type("text/plain")
        .send(
          "IshBor API ishlayapti. Frontend hali qurilmagan — `npm run build` buyrug'ini bajarib, serverni qayta ishga tushiring."
        );
    });
  }

  app.use(errorHandler);
  return app;
}
