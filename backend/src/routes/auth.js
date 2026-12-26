import express from "express";
import {
  RESET_CODE_MAX_ATTEMPTS,
  RESET_CODE_RESEND_COOLDOWN_SECONDS,
  RESET_CODE_TTL_MINUTES,
} from "../../../shared/constants.js";
import { checkPassword } from "../../../shared/passwordPolicy.js";
import { config } from "../config.js";
import { get, run } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { sendPasswordResetEmail } from "../services/mailer.js";
import { ApiError, asyncHandler, badRequest, firstError } from "../utils/http.js";
import { mapUser } from "../utils/mappers.js";
import { fakeVerifyPassword, hashPassword, verifyPassword } from "../utils/password.js";
import {
  clearAuthCookie,
  generateResetCode,
  hashResetCode,
  safeCompareHex,
  setAuthCookie,
  signAuthToken,
} from "../utils/tokens.js";
import { asString, cleanText, isValidEmail, normalizeEmail } from "../utils/validators.js";

export const authRouter = express.Router();

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  keyPrefix: "register",
  message: "Juda ko'p ro'yxatdan o'tish urinishi. Iltimos, birozdan so'ng qayta urinib ko'ring.",
});

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  keyPrefix: "login",
  message: "Juda ko'p kirish urinishi. 10 daqiqadan so'ng qayta urinib ko'ring.",
});

const forgotLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  keyPrefix: "forgot",
  message: "Juda ko'p kod so'rovi yuborildi. Iltimos, bir soatdan so'ng qayta urinib ko'ring.",
});

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  keyPrefix: "reset",
  message: "Juda ko'p urinish. Iltimos, 15 daqiqadan so'ng qayta urinib ko'ring.",
});

const changePasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyPrefix: "change-password",
  message: "Juda ko'p urinish. Iltimos, birozdan so'ng qayta urinib ko'ring.",
});

// ---------------------------------------------------------------------------
// Ro'yxatdan o'tish
// ---------------------------------------------------------------------------
authRouter.post(
  "/register",
  registerLimiter,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const name = cleanText(asString(body.name)).replace(/\s+/g, " ");
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const role = asString(body.role).trim();
    const companyName = cleanText(asString(body.companyName)).replace(/\s+/g, " ");

    const fields = {};
    if (name.length < 2 || name.length > 60) {
      fields.name = "Ismingizni kiriting (2 tadan 60 tagacha belgi).";
    }
    if (!isValidEmail(email)) {
      fields.email = "To'g'ri email manzil kiriting (masalan: ism@example.uz).";
    }
    if (!["seeker", "employer"].includes(role)) {
      fields.role = "Hisob turini tanlang: ish qidiruvchi yoki ish beruvchi.";
    }
    if (role === "employer" && (companyName.length < 2 || companyName.length > 80)) {
      fields.companyName = "Kompaniya nomini kiriting (2 tadan 80 tagacha belgi).";
    }

    const passwordCheck = checkPassword(password, { email, name });
    if (!passwordCheck.valid) {
      fields.password = passwordCheck.errors[0] || "Parol talablarga mos emas.";
    }

    if (Object.keys(fields).length > 0) {
      throw badRequest(firstError(fields), fields);
    }

    const existing = get("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) {
      const message = "Bu email allaqachon ro'yxatdan o'tgan. Kirish sahifasi orqali hisobingizga kiring.";
      throw new ApiError(409, message, { email: message });
    }

    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();

    let userId;
    try {
      const result = run(
        `INSERT INTO users (name, email, password_hash, role, company_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, email, passwordHash, role, role === "employer" ? companyName : "", now]
      );
      userId = Number(result.lastInsertRowid);
    } catch (error) {
      if (String(error?.message || "").includes("UNIQUE")) {
        const message = "Bu email allaqachon ro'yxatdan o'tgan. Kirish sahifasi orqali hisobingizga kiring.";
        throw new ApiError(409, message, { email: message });
      }
      throw error;
    }

    const userRow = get("SELECT * FROM users WHERE id = ?", [userId]);
    setAuthCookie(res, signAuthToken({ id: userRow.id, tokenVersion: userRow.token_version }));

    res.status(201).json({
      user: mapUser(userRow),
      message: "Tabriklaymiz! Hisobingiz muvaffaqiyatli yaratildi.",
    });
  })
);

// ---------------------------------------------------------------------------
// Kirish
// ---------------------------------------------------------------------------
authRouter.post(
  "/login",
  loginLimiter,
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    const fields = {};
    if (!isValidEmail(email)) fields.email = "To'g'ri email manzil kiriting.";
    if (!password) fields.password = "Parolingizni kiriting.";
    if (Object.keys(fields).length > 0) throw badRequest(firstError(fields), fields);

    const userRow = get("SELECT * FROM users WHERE email = ?", [email]);
    if (!userRow) {
      fakeVerifyPassword(password);
      throw new ApiError(401, "Email yoki parol noto'g'ri. Qayta tekshirib ko'ring.");
    }

    if (!verifyPassword(password, userRow.password_hash)) {
      throw new ApiError(401, "Email yoki parol noto'g'ri. Qayta tekshirib ko'ring.");
    }

    setAuthCookie(res, signAuthToken({ id: userRow.id, tokenVersion: userRow.token_version }));
    res.json({ user: mapUser(userRow), message: `Xush kelibsiz, ${userRow.name.split(" ")[0]}!` });
  })
);

// ---------------------------------------------------------------------------
// Chiqish
// ---------------------------------------------------------------------------
authRouter.post("/logout", (req, res) => {
  clearAuthCookie(res);
  res.json({ message: "Hisobingizdan muvaffaqiyatli chiqdingiz." });
});

// ---------------------------------------------------------------------------
// Joriy foydalanuvchi
// ---------------------------------------------------------------------------
authRouter.get("/me", (req, res) => {
  res.json({ user: req.user || null });
});

// ---------------------------------------------------------------------------
// Parolni tiklash: 1-qadam — emailga kod yuborish
// ---------------------------------------------------------------------------
authRouter.post(
  "/forgot-password",
  forgotLimiter,
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    if (!isValidEmail(email)) {
      const message = "To'g'ri email manzil kiriting (masalan: ism@example.uz).";
      throw badRequest(message, { email: message });
    }

    const genericMessage =
      "Agar bu email tizimda ro'yxatdan o'tgan bo'lsa, parolni tiklash kodi yuborildi. " +
      "Pochta qutingizni (spam papkasini ham) tekshiring.";

    const userRow = get("SELECT * FROM users WHERE email = ?", [email]);
    if (!userRow) {
      return res.json({ message: genericMessage });
    }

    const now = Date.now();
    const sentAt = userRow.reset_code_sent_at ? Date.parse(userRow.reset_code_sent_at) : 0;
    const cooldownLeftMs = RESET_CODE_RESEND_COOLDOWN_SECONDS * 1000 - (now - sentAt);

    // Juda tez qayta so'rov yuborilsa, yangi kod yaratmaymiz.
    if (sentAt && cooldownLeftMs > 0) {
      return res.json({ message: genericMessage });
    }

    const code = generateResetCode();
    const codeHash = hashResetCode(email, code);
    const expiresAt = new Date(now + RESET_CODE_TTL_MINUTES * 60 * 1000).toISOString();

    run(
      `UPDATE users
       SET reset_code_hash = ?, reset_code_expires_at = ?, reset_code_sent_at = ?, reset_attempts = 0
       WHERE id = ?`,
      [codeHash, expiresAt, new Date(now).toISOString(), userRow.id]
    );

    let devCode;
    try {
      const result = await sendPasswordResetEmail({
        to: email,
        name: userRow.name,
        code,
        expiresMinutes: RESET_CODE_TTL_MINUTES,
      });
      if (!result.delivered && config.devExposeResetCode) {
        devCode = code;
      }
    } catch (error) {
      console.error("[forgot-password] Email yuborishda xatolik:", error?.message || error);
      if (config.devExposeResetCode) devCode = code;
    }

    const payload = { message: genericMessage };
    if (devCode) payload.devCode = devCode;
    res.json(payload);
  })
);

// ---------------------------------------------------------------------------
// Parolni tiklash: 2-qadam — kodni tekshirish va yangi parolni saqlash
// ---------------------------------------------------------------------------
authRouter.post(
  "/reset-password",
  resetLimiter,
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const code = asString(req.body?.code).trim();
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    const fields = {};
    if (!isValidEmail(email)) fields.email = "To'g'ri email manzil kiriting.";
    if (!/^\d{6}$/.test(code)) fields.code = "6 xonali tasdiqlash kodini kiriting.";
    if (Object.keys(fields).length > 0) throw badRequest(firstError(fields), fields);

    const invalidCode = "Kod noto'g'ri yoki muddati tugagan. Yangi kod so'rab, qayta urinib ko'ring.";
    const userRow = get("SELECT * FROM users WHERE email = ?", [email]);

    if (!userRow || !userRow.reset_code_hash || !userRow.reset_code_expires_at) {
      throw badRequest(invalidCode, { code: invalidCode });
    }

    // Yangi parolni avval tekshiramiz — kod urinishlari behuda sarflanmasin.
    const passwordCheck = checkPassword(newPassword, { email, name: userRow.name });
    if (!passwordCheck.valid) {
      const message = passwordCheck.errors[0] || "Yangi parol talablarga mos emas.";
      throw badRequest(message, { newPassword: message });
    }

    if (Date.parse(userRow.reset_code_expires_at) < Date.now()) {
      run(
        "UPDATE users SET reset_code_hash = NULL, reset_code_expires_at = NULL, reset_attempts = 0 WHERE id = ?",
        [userRow.id]
      );
      const message = "Kodning muddati tugagan. Yangi kod so'rab, qayta urinib ko'ring.";
      throw badRequest(message, { code: message });
    }

    if (Number(userRow.reset_attempts) >= RESET_CODE_MAX_ATTEMPTS) {
      run(
        "UPDATE users SET reset_code_hash = NULL, reset_code_expires_at = NULL, reset_attempts = 0 WHERE id = ?",
        [userRow.id]
      );
      const message = "Juda ko'p noto'g'ri urinish. Yangi kod so'rab, qayta urinib ko'ring.";
      throw badRequest(message, { code: message });
    }

    const expected = hashResetCode(email, code);
    if (!safeCompareHex(expected, userRow.reset_code_hash)) {
      const attempts = Number(userRow.reset_attempts) + 1;
      const left = RESET_CODE_MAX_ATTEMPTS - attempts;

      if (left <= 0) {
        run(
          `UPDATE users
           SET reset_code_hash = NULL, reset_code_expires_at = NULL, reset_code_sent_at = NULL, reset_attempts = 0
           WHERE id = ?`,
          [userRow.id]
        );
        const message = "Kod noto'g'ri. Urinishlar tugadi — yangi kod so'rab, qayta urinib ko'ring.";
        throw badRequest(message, { code: message });
      }

      run("UPDATE users SET reset_attempts = ? WHERE id = ?", [attempts, userRow.id]);
      const message = `Kod noto'g'ri. Yana ${left} ta urinish qoldi.`;
      throw badRequest(message, { code: message });
    }

    if (verifyPassword(newPassword, userRow.password_hash)) {
      const message = "Yangi parol eski paroldan farq qilishi kerak.";
      throw badRequest(message, { newPassword: message });
    }

    const newHash = hashPassword(newPassword);
    run(
      `UPDATE users
       SET password_hash = ?, token_version = token_version + 1,
           reset_code_hash = NULL, reset_code_expires_at = NULL, reset_code_sent_at = NULL, reset_attempts = 0
       WHERE id = ?`,
      [newHash, userRow.id]
    );

    clearAuthCookie(res);
    res.json({
      message: "Parolingiz muvaffaqiyatli yangilandi. Endi yangi parol bilan kirishingiz mumkin.",
    });
  })
);

// ---------------------------------------------------------------------------
// Tizimga kirgan foydalanuvchi parolini almashtirishi
// ---------------------------------------------------------------------------
authRouter.post(
  "/change-password",
  requireAuth,
  changePasswordLimiter,
  asyncHandler(async (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!currentPassword) {
      const message = "Joriy parolingizni kiriting.";
      throw badRequest(message, { currentPassword: message });
    }

    const userRow = get("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (!userRow || !verifyPassword(currentPassword, userRow.password_hash)) {
      const message = "Joriy parol noto'g'ri.";
      throw badRequest(message, { currentPassword: message });
    }

    const passwordCheck = checkPassword(newPassword, { email: userRow.email, name: userRow.name });
    if (!passwordCheck.valid) {
      const message = passwordCheck.errors[0] || "Yangi parol talablarga mos emas.";
      throw badRequest(message, { newPassword: message });
    }

    if (verifyPassword(newPassword, userRow.password_hash)) {
      const message = "Yangi parol joriy paroldan farq qilishi kerak.";
      throw badRequest(message, { newPassword: message });
    }

    const newHash = hashPassword(newPassword);
    const newVersion = Number(userRow.token_version) + 1;
    run("UPDATE users SET password_hash = ?, token_version = ? WHERE id = ?", [
      newHash,
      newVersion,
      userRow.id,
    ]);

    // Joriy qurilma uchun yangi token beramiz, boshqa qurilmalardagi sessiyalar bekor bo'ladi.
    setAuthCookie(res, signAuthToken({ id: userRow.id, tokenVersion: newVersion }));
    res.json({ message: "Parolingiz muvaffaqiyatli o'zgartirildi." });
  })
);
