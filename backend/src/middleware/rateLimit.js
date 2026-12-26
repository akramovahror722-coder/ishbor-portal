import { config } from "../config.js";
import { ApiError } from "../utils/http.js";

/**
 * Oddiy xotiradagi rate limiter (IP bo'yicha).
 * Bitta instansiyada ishlaydigan bepul Render xizmati uchun yetarli.
 */
export function rateLimit({
  windowMs,
  max,
  keyPrefix = "rl",
  message = "Juda ko'p so'rov yuborildi. Iltimos, birozdan so'ng qayta urinib ko'ring.",
}) {
  const hits = new Map();

  return (req, res, next) => {
    if (config.rateLimitDisabled) return next();

    const now = Date.now();

    // Eskirgan yozuvlarni vaqti-vaqti bilan tozalab turamiz.
    if (hits.size > 2000) {
      for (const [key, entry] of hits) {
        if (entry.resetAt <= now) hits.delete(key);
      }
    }

    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const key = `${keyPrefix}:${ip}`;

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return next(new ApiError(429, message));
    }

    next();
  };
}
