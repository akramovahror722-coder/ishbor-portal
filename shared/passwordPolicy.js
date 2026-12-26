// IshBor — parol siyosati. Frontend (kuchlilik o'lchagichi, generator) va backend
// (ro'yxatdan o'tish, parolni tiklash, parolni almashtirish) bir xil qoidalarni ishlatadi.

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

// Ko'p ishlatiladigan, oson topiladigan parollar (kichik harflar bilan, faqat harf va raqamlar).
export const COMMON_PASSWORDS = [
  "password", "password1", "password12", "password123", "password1234", "passw0rd",
  "123456", "1234567", "12345678", "123456789", "1234567890", "12345", "12345678910",
  "qwerty", "qwerty1", "qwerty12", "qwerty123", "qwerty1234", "qwertyuiop", "qwertyui",
  "abc123", "abc12345", "abcd1234", "abcdef", "abcdefg", "abcdefgh", "aa123456", "a1234567",
  "111111", "1111111", "11111111", "111111111", "000000", "00000000", "123123", "123321",
  "121212", "112233", "654321", "666666", "7777777", "88888888", "999999", "101010",
  "iloveyou", "admin", "admin1", "admin12", "admin123", "admin1234", "administrator",
  "welcome", "welcome1", "welcome123", "letmein", "letmein1", "monkey", "monkey123",
  "dragon", "dragon1", "dragon123", "football", "football1", "baseball", "basketball",
  "master", "master1", "master123", "sunshine", "princess", "shadow", "superman", "batman",
  "trustno1", "changeme", "secret", "secret123", "login", "login123", "flower", "hello",
  "hello1", "hello123", "freedom", "whatever", "starwars", "computer", "internet",
  "samsung", "google", "apple", "apple123", "microsoft", "loveme", "mylove", "soccer",
  "hockey", "killer", "jordan", "harley", "ranger", "buster", "thomas", "robert",
  "michael", "jennifer", "daniel", "charlie", "jessica", "michelle", "nicole", "ashley",
  "amanda", "jasmine", "biteme", "summer", "summer1", "winter", "spring", "autumn",
  "pepper", "cookie", "cheese", "banana", "orange", "purple", "yellow", "silver",
  "golden", "diamond", "pokemon", "minecraft", "fortnite", "instagram", "telegram",
  "facebook", "tiktok", "youtube", "naruto", "sasuke", "barcelona", "realmadrid",
  "messi", "ronaldo", "liverpool", "chelsea", "arsenal", "juventus", "london", "paris",
  "moscow", "dubai", "test", "test1", "test123", "test1234", "testtest", "tester",
  "parol", "parol123", "parol1234", "salom", "salom123", "salom1234", "uzbek", "uzbek1",
  "uzbek123", "uzbekistan", "uzbekiston", "toshkent", "toshkent1", "turkiston", "turkistan",
  "dost", "dost123", "do'st", "do'st123", "aziz", "aziz123", "azizbek", "sardor", "jasur",
  "nodir", "akram", "ahror", "dilnoza", "malika", "nodira", "shahzod", "pakhtakor",
  "bunyodkor", "1q2w3e4r", "1q2w3e4r5t", "qazwsx", "qazwsxedc", "zaq12wsx", "asdfgh",
  "asdfghjkl", "zxcvbn", "zxcvbnm", "q1w2e3r4", "q1w2e3r4t5", "1qaz2wsx", "zaq1zaq1",
  "qwe123", "qweasdzxc", "asd123", "zxc123", "987654321", "147258369", "159753",
  "summer2024", "summer2025", "winter2024", "winter2025", "qwerty2024", "qwerty2025",
  "password2024", "password2025", "password2026", "admin2024", "admin2025", "admin2026",
];

const COMMON_SET = new Set(COMMON_PASSWORDS);

// Belgilar har doim harfga almashtiriladi (@ -> a, $ -> s, ! -> i, + -> t).
const SYMBOL_LEET = { "@": "a", "$": "s", "!": "i", "|": "i", "+": "t" };
// Raqamlar faqat ikkita harf orasida kelgandagina harfga almashtiriladi:
// "P@ssw0rd" -> "password", lekin "parol2026" -> "parol2026" (oy va yil saqlanadi).
const DIGIT_LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b" };

function isAsciiLetter(ch) {
  return ch >= "a" && ch <= "z";
}

/** Parolni "leetspeak" uslubidan oddiy ko'rinishga keltiradi: P@ssw0rd -> password */
export function normalizeForCommonCheck(password) {
  const chars = [...String(password || "").toLowerCase()];
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (isAsciiLetter(ch)) {
      out += ch;
      continue;
    }
    if (SYMBOL_LEET[ch]) {
      out += SYMBOL_LEET[ch];
      continue;
    }
    if (ch >= "0" && ch <= "9") {
      const betweenLetters =
        i > 0 && i < chars.length - 1 && isAsciiLetter(chars[i - 1]) && isAsciiLetter(chars[i + 1]);
      out += betweenLetters && DIGIT_LEET[ch] ? DIGIT_LEET[ch] : ch;
    }
    // qolgan belgilar (apostrof, #, %, va h.k.) tashlab yuboriladi
  }
  return out;
}

// "password2026", "admin123", "hello1234" kabi "so'z + raqamlar" ko'rinishidagi parollarni ushlash uchun.
const COMMON_STEMS = [...COMMON_SET].filter(
  (item) => /^[a-z]+$/.test(item) && item.length >= 4 && item.length <= 10
);

export function isCommonPassword(password) {
  const norm = normalizeForCommonCheck(password);
  if (norm.length < 4) return false;

  // To'liq mos kelish: "password", "qwerty123", "123456789" ...
  if (COMMON_SET.has(norm)) return true;

  // Uzunroq parol ichida mashhur parol qatnashgan bo'lsa: "mypassword123", "superadmin2026" ...
  for (const common of COMMON_SET) {
    if (common.length >= 6 && norm.includes(common)) return true;
  }

  // "parol2026", "admin123", "salom12345" kabi bosh qismi mashhur so'z, qolgani faqat raqamlar.
  for (const stem of COMMON_STEMS) {
    if (norm.startsWith(stem) && /^\d*$/.test(norm.slice(stem.length))) return true;
  }

  return false;
}

export function containsPersonalInfo(password, email, name) {
  const lower = String(password || "").toLowerCase();
  const norm = normalizeForCommonCheck(password);
  const tokens = [];

  if (email) {
    const local = String(email).split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
    if (local.length >= 4 && local.length <= 30) tokens.push(local);
  }
  if (name) {
    for (const part of String(name).toLowerCase().split(/\s+/)) {
      const clean = part.replace(/[^a-z]/g, "");
      if (clean.length >= 3) tokens.push(clean);
    }
  }

  return tokens.some((token) => lower.includes(token) || (token.length >= 4 && norm.includes(token)));
}

export function checkPassword(password, context = {}) {
  const value = typeof password === "string" ? password : "";
  const empty = value.length === 0;

  const checks = {
    length: value.length >= PASSWORD_MIN_LENGTH && value.length <= PASSWORD_MAX_LENGTH,
    upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value),
    digit: /[0-9]/.test(value),
    symbol: /[^A-Za-z0-9\s]/.test(value),
    notCommon: empty || !isCommonPassword(value),
    personal: empty || !containsPersonalInfo(value, context.email, context.name),
  };

  const errors = [];
  if (!checks.length) {
    errors.push(
      `Parol kamida ${PASSWORD_MIN_LENGTH} ta va ko'pi bilan ${PASSWORD_MAX_LENGTH} ta belgidan iborat bo'lishi kerak.`
    );
  }
  if (!empty) {
    if (!checks.upper) errors.push("Parolda kamida bitta katta harf (A–Z) bo'lishi kerak.");
    if (!checks.lower) errors.push("Parolda kamida bitta kichik harf (a–z) bo'lishi kerak.");
    if (!checks.digit) errors.push("Parolda kamida bitta raqam (0–9) bo'lishi kerak.");
    if (!checks.symbol) errors.push("Parolda kamida bitta maxsus belgi (!@#$% va h.k.) bo'lishi kerak.");
    if (!checks.notCommon) {
      errors.push("Bu parol juda ko'p ishlatiladi va oson topiladi. Boshqa, murakkabroq parol tanlang.");
    }
    if (!checks.personal) {
      errors.push("Parolda shaxsiy ma'lumotlaringiz (ism yoki email) ishlatilmasin.");
    }
  }

  const variety = [checks.upper, checks.lower, checks.digit, checks.symbol].filter(Boolean).length;
  let score = 0;
  if (!empty) {
    if (checks.length) score += 1;
    if (variety >= 2) score += 1;
    if (variety >= 3) score += 1;
    if (variety === 4 && value.length >= 10) score += 1;
    if (value.length >= 16 && variety === 4) score = 4;
    if (!checks.notCommon || !checks.personal) score = Math.min(score, 1);
    if (!checks.length) score = Math.min(score, 1);
  }
  score = Math.max(0, Math.min(4, score));

  const levels = ["Juda zaif", "Zaif", "O'rtacha", "Kuchli", "Juda kuchli"];
  const valid = Object.values(checks).every(Boolean);

  return { valid, score, level: empty ? "" : levels[score], checks, errors };
}

// ---- Kuchli parol generatori ----

const GEN_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const GEN_LOWER = "abcdefghijkmnopqrstuvwxyz";
const GEN_DIGITS = "23456789";
const GEN_SYMBOLS = "!@#$%&*?+-=";

function secureRandomInt(max) {
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let value;
  do {
    globalThis.crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

function pick(chars) {
  return chars[secureRandomInt(chars.length)];
}

/** Kuchli, eslab qolish oson bo'lgan tasodifiy parol yaratadi (standart 14 belgi). */
export function generateStrongPassword(length = 14) {
  const size = Math.max(PASSWORD_MIN_LENGTH, Math.min(64, Number(length) || 14));
  const all = GEN_UPPER + GEN_LOWER + GEN_DIGITS + GEN_SYMBOLS;

  for (let attempt = 0; attempt < 40; attempt++) {
    const chars = [pick(GEN_UPPER), pick(GEN_LOWER), pick(GEN_DIGITS), pick(GEN_SYMBOLS)];
    while (chars.length < size) chars.push(pick(all));

    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    const candidate = chars.join("");
    if (checkPassword(candidate).valid) return candidate;
  }

  return `KuchliParol#${secureRandomInt(9000) + 1000}`;
}

/** Parol uchun qisqa tavsif: "8+ belgi, katta va kichik harf, raqam, maxsus belgi" */
export const PASSWORD_RULE_SHORT =
  "Kamida 8 ta belgi, katta va kichik harf, raqam hamda maxsus belgi ishlatilsin.";
