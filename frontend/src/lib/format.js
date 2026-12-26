const MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

/** 5 000 000 -> "5 mln", 4 500 000 -> "4,5 mln", 800 000 -> "800 ming" */
function compactAmount(value) {
  if (value >= 1_000_000) {
    const mln = Math.round((value / 1_000_000) * 10) / 10;
    const text = Number.isInteger(mln) ? String(mln) : String(mln).replace(".", ",");
    return `${text} mln`;
  }
  const ming = Math.round(value / 1000);
  return `${formatNumber(ming)} ming`;
}

/** Oylik maoshni chiroyli ko'rinishda qaytaradi. */
export function formatSalary(min, max) {
  const hasMin = Number.isFinite(min) && min > 0;
  const hasMax = Number.isFinite(max) && max > 0;
  if (!hasMin && !hasMax) return "Kelishilgan holda";
  if (hasMin && hasMax) {
    if (min === max) return `${compactAmount(min)} so'm`;
    return `${compactAmount(min)} – ${compactAmount(max)} so'm`;
  }
  if (hasMin) return `${compactAmount(min)} so'mdan`;
  return `${compactAmount(max)} so'mgacha`;
}

export function formatNumber(value) {
  const n = Number(value) || 0;
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function formatDate(iso, { withYear = true } = {}) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  return withYear ? `${day}-${month} ${date.getFullYear()}` : `${day}-${month}`;
}

export function timeAgo(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "hozirgina";
  if (minutes < 60) return `${minutes} daqiqa oldin`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} soat oldin`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "kecha";
  if (days < 7) return `${days} kun oldin`;
  return formatDate(iso);
}

/** Matnning bosh qismini qisqartiradi. */
export function excerpt(text, maxLength = 150) {
  const clean = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}…`;
}

export function initialsOf(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "IB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function hashString(value) {
  const str = String(value || "");
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Matnni qatorlarga bo'lib, bo'sh qatorlarni olib tashlaydi. */
export function toLines(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function splitParagraphs(text) {
  return String(text || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** "7.5" kabi million qiymatni ko'rsatish uchun: 7500000 -> "7.5" */
export function toMillions(value) {
  if (!Number.isFinite(value) || value <= 0) return "";
  const mln = Math.round((value / 1_000_000) * 100) / 100;
  return String(mln);
}

export function pluralUz(count, forms) {
  // forms: [birlik, ko'plik] — masalan ["ta ish o'rni", "ta ish o'rni"]
  const n = Math.abs(Number(count) || 0);
  if (n === 1) return forms[0];
  return forms[1] || forms[0];
}
