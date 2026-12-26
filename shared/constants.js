// IshBor — backend va frontend uchun umumiy konstantalar.
// Ikkala tomonda bir xil qiymatlar ishlatilishi uchun shu fayldan import qilinadi.

export const CATEGORIES = [
  "IT va dasturlash",
  "Marketing va SMM",
  "Sotuv va mijozlar bilan ishlash",
  "Moliya va buxgalteriya",
  "Ta'lim va repetitorlik",
  "Dizayn va kreativ",
  "Logistika va yetkazib berish",
  "Muhandislik va ishlab chiqarish",
  "Tibbiyot va sog'liqni saqlash",
  "Xizmat ko'rsatish va restoran",
  "Ma'muriyat va ofis",
  "Boshqa",
];

export const LOCATIONS = [
  "Toshkent",
  "Samarqand",
  "Buxoro",
  "Farg'ona",
  "Andijon",
  "Namangan",
  "Qarshi",
  "Termiz",
  "Urganch",
  "Nukus",
  "Navoiy",
  "Jizzax",
  "Guliston",
  "Boshqa hudud",
];

export const EMPLOYMENT_TYPES = [
  "To'liq stavka",
  "Yarim stavka",
  "Masofadan",
  "Shartnoma",
  "Amaliyot",
];

export const EXPERIENCE_LEVELS = [
  "Tajriba talab qilinmaydi",
  "1–3 yil",
  "3–5 yil",
  "5+ yil",
];

export const COMPANY_SIZES = [
  "1–10 xodim",
  "11–50 xodim",
  "51–200 xodim",
  "200+ xodim",
];

export const ROLES = {
  SEEKER: "seeker",
  EMPLOYER: "employer",
};

export const ROLE_LABELS = {
  seeker: "Ish qidiruvchi",
  employer: "Ish beruvchi",
};

export const APPLICATION_STATUSES = ["new", "reviewed", "accepted", "rejected"];

export const APPLICATION_STATUS_LABELS = {
  new: "Yangi",
  reviewed: "Ko'rib chiqilgan",
  accepted: "Qabul qilingan",
  rejected: "Rad etilgan",
};

export const JOB_STATUSES = ["active", "closed"];

export const JOB_STATUS_LABELS = {
  active: "Faol",
  closed: "Yopilgan",
};

export const SALARY_LIMITS = {
  MIN: 0,
  MAX: 1_000_000_000_000, // 1 trillion so'm — amalda cheksiz
};

export const RESET_CODE_TTL_MINUTES = 10;
export const RESET_CODE_MAX_ATTEMPTS = 5;
export const RESET_CODE_RESEND_COOLDOWN_SECONDS = 60;
