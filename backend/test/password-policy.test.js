import test from "node:test";
import assert from "node:assert/strict";
import {
  checkPassword,
  generateStrongPassword,
  isCommonPassword,
  normalizeForCommonCheck,
  PASSWORD_MIN_LENGTH,
} from "../../shared/passwordPolicy.js";

test("normalizeForCommonCheck leetspeak ni oddiy harflarga aylantiradi", () => {
  assert.equal(normalizeForCommonCheck("P@ssw0rd"), "password");
  assert.equal(normalizeForCommonCheck("Adm1n!2026"), "admini2026");
  assert.equal(normalizeForCommonCheck("Qw3rty#"), "qwerty");
});

test("mashhur va oddiy parollar aniqlanadi", () => {
  for (const bad of [
    "password",
    "Password1",
    "P@ssw0rd123",
    "qwerty123",
    "12345678",
    "admin123",
    "parol2026",
    "salom12345",
    "mypassword2026",
    "iloveyou1",
    "uzbekiston2026",
    "Test1234!",
  ]) {
    assert.equal(isCommonPassword(bad), true, `"${bad}" oddiy parol sifatida aniqlanishi kerak`);
  }
});

test("kuchli tasodifiy parollar oddiy ro'yxatga tushmaydi", () => {
  for (const good of ["KuchliParol#2026x", "Xy7!mQ2#vL9@aZ", "Tr0ub4dor&3x", "YashilDaraxt!84"]) {
    assert.equal(isCommonPassword(good), false, `"${good}" oddiy bo'lmasligi kerak`);
  }
});

test("checkPassword asosiy talablarni tekshiradi", () => {
  const empty = checkPassword("");
  assert.equal(empty.valid, false);
  assert.equal(empty.score, 0);
  assert.deepEqual(empty.errors.length, 1);

  const tooShort = checkPassword("Ab1!xyz");
  assert.equal(tooShort.valid, false);
  assert.equal(tooShort.checks.length, false);
  assert.equal(PASSWORD_MIN_LENGTH, 8);

  const exactMin = checkPassword("Kitob1!A");
  assert.equal(exactMin.checks.length, true);
  assert.equal(exactMin.valid, true);

  // Alifbo ketma-ketligiga asoslangan parol ham oddiy hisoblanadi
  assert.equal(checkPassword("Abcdef1!").valid, false);
  assert.equal(checkPassword("Abcdef1!").checks.notCommon, false);

  assert.equal(checkPassword("abcdefgh").valid, false);
  assert.equal(checkPassword("abcdefgh").checks.upper, false);
  assert.equal(checkPassword("abcdefgh").checks.digit, false);
  assert.equal(checkPassword("abcdefgh").checks.symbol, false);

  assert.equal(checkPassword("Abcdefg1").checks.symbol, false);
  assert.equal(checkPassword("Abcdefg1").valid, false);
  assert.equal(checkPassword("ABCDEFG1!").checks.lower, false);
  assert.equal(checkPassword("abcdefg1!").checks.upper, false);
  assert.equal(checkPassword("Abcdefgh!").checks.digit, false);
});

test("mashhur parollar va shaxsiy ma'lumot qatnashgan parollar rad etiladi", () => {
  const common = checkPassword("Password123!");
  assert.equal(common.valid, false);
  assert.equal(common.checks.notCommon, false);
  assert.ok(common.errors.some((e) => e.includes("oson topiladi")));
  assert.ok(common.score <= 1);

  const personal = checkPassword("Aziz#2026x", { name: "Aziz Karimov", email: "aziz@example.uz" });
  assert.equal(personal.valid, false);
  assert.equal(personal.checks.personal, false);

  const emailLocal = checkPassword("Meningsaytim2026!", { email: "meningsaytim@example.uz" });
  assert.equal(emailLocal.valid, false);
  assert.equal(emailLocal.checks.personal, false);

  const withoutContext = checkPassword("Aziz#2026x");
  assert.equal(withoutContext.valid, true);
});

test("checkPassword uzun va xilma-xil parolga yuqori baho beradi", () => {
  const strong = checkPassword("Xy7!mQ2#vL9@aZ");
  assert.equal(strong.valid, true);
  assert.equal(strong.score, 4);

  const medium = checkPassword("Kitob1!A");
  assert.equal(medium.valid, true);
  assert.ok(medium.score >= 2 && medium.score <= 3);
});

test("generateStrongPassword har doim talablarga mos, noyob parol yaratadi", () => {
  const generated = new Set();
  for (let i = 0; i < 60; i++) {
    const password = generateStrongPassword();
    assert.equal(password.length, 14);
    const result = checkPassword(password);
    assert.equal(result.valid, true, `Yaratilgan parol mos emas: ${password}`);
    assert.equal(result.checks.upper && result.checks.lower && result.checks.digit && result.checks.symbol, true);
    generated.add(password);
  }
  assert.ok(generated.size >= 58, "Yaratilgan parollar deyarli har xil bo'lishi kerak");
});

test("generateStrongPassword uzunlikni cheklaydi", () => {
  assert.equal(generateStrongPassword(4).length, 8);
  assert.equal(generateStrongPassword(20).length, 20);
  assert.equal(generateStrongPassword(500).length, 64);
});
