export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    if (fields) this.fields = fields;
  }
}

export function badRequest(message, fields) {
  return new ApiError(400, message, fields);
}

export function unauthorized(message = "Avval hisobingizga kiring.") {
  return new ApiError(401, message);
}

export function forbidden(message = "Bu amalni bajarishga ruxsatingiz yo'q.") {
  return new ApiError(403, message);
}

export function notFound(message = "Ma'lumot topilmadi.") {
  return new ApiError(404, message);
}

/** Express 4 uchun async handler wrapper — xatolarni markaziy error handlerga uzatadi. */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/** Birinchi xatolikni umumiy xabar sifatida qaytaradi. */
export function firstError(fieldErrors, fallback = "Kiritilgan ma'lumotlarni tekshirib qayta urinib ko'ring.") {
  const values = Object.values(fieldErrors).flat().filter(Boolean);
  return values[0] || fallback;
}
