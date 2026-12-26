import crypto from "node:crypto";

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };

/** Parolni scrypt yordamida xeshlaydi: "scrypt$<salt>$<hash>" */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

/** Parolni saqlangan xesh bilan solishtiradi (vaqt hujumiga chidamli). */
export function verifyPassword(password, stored) {
  try {
    if (typeof stored !== "string" || typeof password !== "string") return false;
    const [scheme, saltHex, hashHex] = stored.split("$");
    if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    const derived = crypto.scryptSync(password, salt, expected.length, SCRYPT_OPTIONS);
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/** Foydalanuvchi mavjudligini oshkor qilmaslik uchun "bo'sh" tekshiruv. */
export function fakeVerifyPassword(password) {
  try {
    crypto.scryptSync(String(password || "x"), "ishbor-dummy-salt", KEY_LENGTH, SCRYPT_OPTIONS);
  } catch {
    // e'tiborsiz
  }
  return false;
}
