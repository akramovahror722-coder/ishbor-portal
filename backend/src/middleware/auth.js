import { config } from "../config.js";
import { get } from "../db.js";
import { ApiError } from "../utils/http.js";
import { mapUser } from "../utils/mappers.js";
import { verifyAuthToken } from "../utils/tokens.js";

/** Cookie'dagi JWT orqali foydalanuvchini yuklaydi. Token eskirgan bo'lsa null. */
export function loadUserFromRequest(req) {
  const token = req.cookies?.[config.cookieName];
  if (!token) return null;

  const payload = verifyAuthToken(token);
  if (!payload) return null;

  const row = get("SELECT * FROM users WHERE id = ?", [payload.sub]);
  if (!row) return null;
  if (Number(payload.tv) !== Number(row.token_version)) return null;

  return mapUser(row);
}

export function optionalAuth(req, res, next) {
  req.user = loadUserFromRequest(req);
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) req.user = loadUserFromRequest(req);
  if (!req.user) return next(new ApiError(401, "Avval hisobingizga kiring."));
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) req.user = loadUserFromRequest(req);
    if (!req.user) return next(new ApiError(401, "Avval hisobingizga kiring."));
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Bu amalni bajarish uchun hisob turi mos emas."));
    }
    next();
  };
}
