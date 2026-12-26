import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

export function signAuthToken(user) {
  return jwt.sign({ sub: user.id, tv: user.tokenVersion }, config.jwtSecret, {
    expiresIn: `${config.jwtExpiresInDays}d`,
  });
}

export function verifyAuthToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (!payload || typeof payload !== "object" || !payload.sub) return null;
    return payload;
  } catch {
    return null;
  }
}

function cookieBaseOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProd,
    path: "/",
  };
}

export function setAuthCookie(res, token) {
  res.cookie(config.cookieName, token, {
    ...cookieBaseOptions(),
    maxAge: config.jwtExpiresInDays * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(config.cookieName, cookieBaseOptions());
}

/** 6 xonali tasodifiy kod (kriptografik jihatdan xavfsiz). */
export function generateResetCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Kodni maxfiy kalit bilan HMAC-SHA256 orqali xeshlaydi. */
export function hashResetCode(email, code) {
  return crypto
    .createHmac("sha256", config.jwtSecret)
    .update(`${String(email).toLowerCase()}:${String(code)}`)
    .digest("hex");
}

export function safeCompareHex(a, b) {
  try {
    const bufA = Buffer.from(String(a), "hex");
    const bufB = Buffer.from(String(b), "hex");
    return bufA.length === bufB.length && bufA.length > 0 && crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}
