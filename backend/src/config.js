import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const backendRoot = path.resolve(__dirname, "..");
export const repoRoot = path.resolve(backendRoot, "..");

// .env fayllarni yuklaymiz: avval repo ildizidagi, keyin backend ichidagi.
// Mavjud muhit o'zgaruvchilari (masalan, Render'dagi) ustidan yozilmaydi.
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(backendRoot, ".env") });

function toBool(value, fallback = false) {
  if (value === undefined || value === null || value === "") return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).trim().toLowerCase());
}

function toInt(value, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";
const isTest = nodeEnv === "test";

let jwtSecret = process.env.JWT_SECRET || "";
if (!jwtSecret) {
  if (isProd) {
    jwtSecret = crypto.randomBytes(48).toString("hex");
    console.warn(
      "[config] JWT_SECRET berilmagan — vaqtinchalik tasodifiy kalit yaratildi. " +
        "Production'da JWT_SECRET ni albatta o'rnating!"
    );
  } else {
    jwtSecret = "dev-only-ishbor-jwt-secret-change-me";
  }
}

export const config = {
  nodeEnv,
  isProd,
  isTest,
  port: toInt(process.env.PORT, 5000),
  host: process.env.HOST || "0.0.0.0",
  dbPath: process.env.DB_PATH || path.join(backendRoot, "data", "ishbor.db"),
  frontendDist: path.resolve(repoRoot, "frontend", "dist"),
  jwtSecret,
  jwtExpiresInDays: 7,
  cookieName: "ishbor_token",
  seedDemo: toBool(process.env.SEED_DEMO, true),
  rateLimitDisabled: toBool(process.env.RATE_LIMIT_DISABLED, isTest),
  devExposeResetCode: toBool(process.env.DEV_EXPOSE_RESET_CODE, !isProd),
  appUrl: (process.env.APP_URL || "").replace(/\/+$/, ""),

  // ---- Email sozlamalari ----
  // EMAIL_PROVIDER: "resend" | "smtp" | "brevo" | "console" (bo'sh bo'lsa avtomatik aniqlanadi)
  emailProvider: (process.env.EMAIL_PROVIDER || "").trim().toLowerCase(),
  mailFrom: process.env.MAIL_FROM || "IshBor <onboarding@resend.dev>",
  resendApiKey: process.env.RESEND_API_KEY || "",
  brevoApiKey: process.env.BREVO_API_KEY || "",
  smtp: {
    host: process.env.SMTP_HOST || (process.env.GMAIL_USER ? "smtp.gmail.com" : ""),
    port: toInt(process.env.SMTP_PORT, process.env.GMAIL_USER ? 465 : 587),
    secure: toBool(process.env.SMTP_SECURE, toInt(process.env.SMTP_PORT, 587) === 465 || Boolean(process.env.GMAIL_USER)),
    user: process.env.SMTP_USER || process.env.GMAIL_USER || "",
    pass: process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "",
  },
};
