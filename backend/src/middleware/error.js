import { ApiError } from "../utils/http.js";

export function apiNotFound(req, res) {
  res.status(404).json({ error: "So'ralgan manzil topilmadi." });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ApiError) {
    const body = { error: err.message };
    if (err.fields) body.fields = err.fields;
    return res.status(err.status).json(body);
  }

  // JSON tanasi buzilgan bo'lsa
  if (err?.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ error: "So'rov ma'lumotlari noto'g'ri formatda yuborilgan." });
  }

  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Yuborilgan ma'lumot hajmi juda katta." });
  }

  console.error("[server error]", err);
  return res.status(500).json({
    error: "Serverda kutilmagan xatolik yuz berdi. Birozdan so'ng qayta urinib ko'ring.",
  });
}
