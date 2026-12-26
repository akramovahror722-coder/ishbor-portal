const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+0-9()\-\s]{5,30}$/;

export function asString(value) {
  return typeof value === "string" ? value : "";
}

export function cleanText(value) {
  return asString(value).replace(/\r\n/g, "\n").trim();
}

/** Ko'p qatorli matnni tozalaydi: har bir qatordagi ortiqcha bo'shliqlarni oladi. */
export function cleanMultiline(value) {
  return asString(value)
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeEmail(value) {
  return asString(value).trim().toLowerCase();
}

export function isValidEmail(email) {
  return typeof email === "string" && email.length >= 5 && email.length <= 120 && EMAIL_RE.test(email);
}

export function isValidPhone(phone) {
  if (!phone) return true;
  if (!PHONE_RE.test(phone)) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Havolani tekshiradi. "example.uz" kabi manzillarga https:// qo'shib beradi.
 * Noto'g'ri bo'lsa null qaytaradi.
 */
export function normalizeWebsite(value) {
  const raw = asString(value).trim();
  if (!raw) return "";
  if (raw.length > 200) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    if (!url.hostname || (!url.hostname.includes(".") && url.hostname !== "localhost")) return null;
    if (/\s/.test(withScheme)) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function parsePositiveInt(value, fallback = null, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value === undefined || value === null || value === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const int = Math.trunc(n);
  if (int < min || int > max) return fallback;
  return int;
}

/** optionalInteger: bo'sh bo'lsa null, noto'g'ri bo'lsa NaN qaytaradi. */
export function parseOptionalInteger(value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return Number.NaN;
  const int = Math.round(n);
  if (int < min || int > max) return Number.NaN;
  return int;
}

/** SQL LIKE uchun maxsus belgilarni ekranlaydi. */
export function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function mapFieldsToList(fields) {
  const out = {};
  for (const [key, value] of Object.entries(fields)) {
    if (Array.isArray(value)) {
      if (value.length) out[key] = value[0];
    } else if (value) {
      out[key] = value;
    }
  }
  return out;
}
