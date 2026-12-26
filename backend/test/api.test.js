import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ishbor-api-test-"));
process.env.NODE_ENV = "test";
process.env.DB_PATH = path.join(tmpDir, "test.db");
process.env.SEED_DEMO = "true";
process.env.RATE_LIMIT_DISABLED = "true";
process.env.DEV_EXPOSE_RESET_CODE = "true";
process.env.EMAIL_PROVIDER = "console";
process.env.JWT_SECRET = "test-secret-for-ishbor-tests";
delete process.env.RESEND_API_KEY;
delete process.env.BREVO_API_KEY;
delete process.env.SMTP_HOST;
delete process.env.GMAIL_USER;

const { createApp } = await import("../src/app.js");
const { closeDb, get, run } = await import("../src/db.js");
const { DEMO_PASSWORD } = await import("../src/seed.js");

const GOOD_PASSWORD = "KuchliParol#2026x";
const NEW_PASSWORD = "YangiParol#2026x";
const THIRD_PASSWORD = "Almashtirilgan#Parol9";
const FAKE_HASH_PREFIX = "scrypt$";

let server;
let baseUrl;

before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDb();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

function makeClient() {
  let cookie = "";
  return {
    async req(method, url, body) {
      const headers = {};
      if (body !== undefined) headers["Content-Type"] = "application/json";
      if (cookie) headers.Cookie = cookie;

      const response = await fetch(baseUrl + url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      const setCookies = response.headers.getSetCookie();
      for (const raw of setCookies) {
        const pair = raw.split(";")[0];
        const eq = pair.indexOf("=");
        const name = pair.slice(0, eq).trim();
        const value = pair.slice(eq + 1).trim();
        if (name === "ishbor_token") {
          cookie = value ? `${name}=${value}` : "";
        }
      }

      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      return { status: response.status, data, setCookies };
    },
    get cookie() {
      return cookie;
    },
    set cookie(value) {
      cookie = value;
    },
  };
}

async function login(email, password = DEMO_PASSWORD) {
  const client = makeClient();
  const res = await client.req("POST", "/api/auth/login", { email, password });
  assert.equal(res.status, 200, `Login muvaffaqiyatsiz: ${JSON.stringify(res.data)}`);
  return { client, user: res.data.user };
}

let uniqueCounter = 0;
function uniqueEmail(prefix) {
  uniqueCounter += 1;
  return `${prefix}.${Date.now()}.${uniqueCounter}@example.uz`;
}

async function registerUser({ role = "seeker", name = "Sinov Foydalanuvchi", email, password = GOOD_PASSWORD, companyName } = {}) {
  const client = makeClient();
  const finalEmail = email || uniqueEmail(role === "seeker" ? "sinov.seeker" : "sinov.employer");
  const body = { name, email: finalEmail, password, role };
  if (role === "employer") body.companyName = companyName ?? "Sinov Kompaniya";
  const res = await client.req("POST", "/api/auth/register", body);
  assert.equal(res.status, 201, `Ro'yxatdan o'tish muvaffaqiyatsiz: ${JSON.stringify(res.data)}`);
  return { client, user: res.data.user, email: finalEmail, password };
}

// ===========================================================================
// 1. Umumiy ma'lumotlar va e'lonlar ro'yxati
// ===========================================================================

test("GET /api/health va /api/meta ishlaydi", async () => {
  const client = makeClient();

  const health = await client.req("GET", "/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const meta = await client.req("GET", "/api/meta");
  assert.equal(meta.status, 200);
  assert.equal(meta.data.categories.length, 12);
  assert.ok(meta.data.locations.includes("Toshkent"));
  assert.equal(meta.data.stats.activeJobs, 29);
  assert.equal(meta.data.stats.companies, 10);
  assert.equal(meta.data.stats.seekers, 4);
  assert.equal(meta.data.stats.applications, 11);
  assert.equal(meta.data.categoryCounts["IT va dasturlash"], 3);
  assert.equal(meta.data.categoryCounts["Marketing va SMM"], 2, "Yopilgan SMM e'loni sanalmaydi");
});

test("E'lonlar ro'yxati: qidiruv, filtrlar, saralash va sahifalash", async () => {
  const client = makeClient();

  const firstPage = await client.req("GET", "/api/jobs?limit=24");
  assert.equal(firstPage.status, 200);
  assert.equal(firstPage.data.total, 29, "Faqat faol e'lonlar ko'rinadi");
  assert.equal(firstPage.data.items.length, 24);
  assert.equal(firstPage.data.pages, 2);

  const secondPage = await client.req("GET", "/api/jobs?limit=24&page=2");
  assert.equal(secondPage.data.items.length, 5);
  const firstIds = new Set(firstPage.data.items.map((j) => j.id));
  for (const job of secondPage.data.items) assert.equal(firstIds.has(job.id), false);

  const newest = await client.req("GET", "/api/jobs?limit=1");
  assert.equal(newest.data.items[0].title, "Frontend dasturchi (React)");
  assert.equal(newest.data.items[0].companyName, "Novda Tech");

  const searched = await client.req("GET", `/api/jobs?search=${encodeURIComponent("Novda")}`);
  assert.equal(searched.data.total, 4);

  // Yopilgan e'lonlar ommaviy ro'yxatning hech bir sahifasida chiqmaydi
  const closedIds = new Set(
    (await import("../src/db.js")).all("SELECT id FROM jobs WHERE status = 'closed'").map((r) => r.id)
  );
  assert.ok(closedIds.size >= 1);
  for (let page = 1; page <= firstPage.data.pages; page++) {
    const res = await client.req("GET", `/api/jobs?limit=24&page=${page}`);
    for (const job of res.data.items) {
      assert.equal(closedIds.has(job.id), false, "Yopilgan e'lon ommaviy ro'yxatda chiqmasligi kerak");
    }
  }
  for (const id of closedIds) {
    const detail = await client.req("GET", `/api/jobs/${id}`);
    assert.equal(detail.status, 200, "Yopilgan e'lon sahifasi ochilishi mumkin");
    assert.equal(detail.data.job.status, "closed");
  }

  const itJobs = await client.req("GET", `/api/jobs?category=${encodeURIComponent("IT va dasturlash")}`);
  assert.equal(itJobs.data.total, 3);
  for (const job of itJobs.data.items) assert.equal(job.category, "IT va dasturlash");

  const remote = await client.req("GET", `/api/jobs?type=${encodeURIComponent("Masofadan")}`);
  assert.equal(remote.data.total, 4);
  for (const job of remote.data.items) assert.equal(job.employmentType, "Masofadan");

  const samarkand = await client.req("GET", `/api/jobs?location=${encodeURIComponent("Samarqand")}`);
  assert.equal(samarkand.data.total, 3);
  for (const job of samarkand.data.items) assert.equal(job.location, "Samarqand");

  const highSalary = await client.req("GET", "/api/jobs?minSalary=12000000&limit=24");
  assert.ok(highSalary.data.total >= 4);
  for (const job of highSalary.data.items) {
    assert.ok(Math.max(job.salaryMin ?? 0, job.salaryMax ?? 0) >= 12000000);
  }

  const salaryDesc = await client.req("GET", "/api/jobs?sort=salary_desc&limit=24");
  assert.equal(salaryDesc.data.items[0].title, "Stomatolog");
  assert.equal(salaryDesc.data.items[0].salaryMax, 25000000);

  const combined = await client.req(
    "GET",
    `/api/jobs?search=${encodeURIComponent("dasturchi")}&category=${encodeURIComponent("IT va dasturlash")}`
  );
  assert.ok(combined.data.total >= 1);
  for (const job of combined.data.items) assert.equal(job.category, "IT va dasturlash");

  // Noto'g'ri parametrlar e'tiborsiz qoldiriladi (500 bermaydi)
  const weird = await client.req("GET", "/api/jobs?page=-5&limit=999&category=yoq&sort=abc");
  assert.equal(weird.status, 200);
  assert.equal(weird.data.limit, 24);
  assert.equal(weird.data.page, 1);
});

test("Bitta e'lon tafsiloti va 404 holat", async () => {
  const client = makeClient();
  const list = await client.req("GET", `/api/jobs?search=${encodeURIComponent("Frontend dasturchi")}`);
  const frontendJob = list.data.items[0];

  const detail = await client.req("GET", `/api/jobs/${frontendJob.id}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.data.job.id, frontendJob.id);
  assert.equal(detail.data.employer.companyName, "Novda Tech");
  assert.ok(detail.data.employer.companyDescription.length > 20);
  assert.equal(detail.data.isSaved, false);
  assert.equal(detail.data.application, null);
  assert.equal(detail.data.isOwner, false);
  assert.equal(detail.data.similar.length, 3);
  for (const similar of detail.data.similar) assert.notEqual(similar.id, frontendJob.id);

  assert.equal((await client.req("GET", "/api/jobs/999999")).status, 404);
  assert.equal((await client.req("GET", "/api/jobs/abc")).status, 404);
  assert.equal((await client.req("GET", "/api/yoq-manzil")).status, 404);
});

// ===========================================================================
// 2. Ro'yxatdan o'tish va parol siyosati
// ===========================================================================

test("Ro'yxatdan o'tishda oddiy va zaif parollar rad etiladi", async () => {
  const client = makeClient();
  const base = { name: "Parol Sinovi", email: uniqueEmail("parol.sinovi"), role: "seeker" };

  for (const weak of ["Sh0rt!A", "abcdefgh", "Abcdefg1", "Password123!", "Qwerty#2026", "12345678", ""]) {
    const res = await client.req("POST", "/api/auth/register", { ...base, password: weak });
    assert.equal(res.status, 400, `"${weak}" rad etilishi kerak`);
    assert.ok(res.data.fields?.password, `"${weak}" uchun parol xatosi ko'rsatilishi kerak`);
  }

  // Ism va email qatnashgan parol rad etiladi
  const personal = await client.req("POST", "/api/auth/register", {
    ...base,
    name: "Aziz Karimov",
    email: "aziz.karimov@example.uz",
    password: "Aziz#2026x",
  });
  assert.equal(personal.status, 400);
  assert.ok(personal.data.fields?.password.includes("shaxsiy"));

  // Majburiy maydonlar
  const invalid = await client.req("POST", "/api/auth/register", {
    name: "A",
    email: "noto-gri-email",
    password: GOOD_PASSWORD,
    role: "admin",
  });
  assert.equal(invalid.status, 400);
  assert.ok(invalid.data.fields.name);
  assert.ok(invalid.data.fields.email);
  assert.ok(invalid.data.fields.role);

  // Ish beruvchi kompaniya nomisiz ro'yxatdan o'tolmaydi
  const noCompany = await client.req("POST", "/api/auth/register", {
    name: "Kompaniyasiz",
    email: uniqueEmail("kompaniyasiz"),
    password: GOOD_PASSWORD,
    role: "employer",
  });
  assert.equal(noCompany.status, 400);
  assert.ok(noCompany.data.fields.companyName);
});

test("Muvaffaqiyatli ro'yxatdan o'tish, dublikat email va sessiya", async () => {
  const client = makeClient();
  const email = "  Yangi.Seeker@Example.UZ  ";

  const res = await client.req("POST", "/api/auth/register", {
    name: "  Yangi   Foydalanuvchi ",
    email,
    password: GOOD_PASSWORD,
    role: "seeker",
  });
  assert.equal(res.status, 201);
  assert.equal(res.data.user.email, "yangi.seeker@example.uz", "Email kichik harflarga keltiriladi");
  assert.equal(res.data.user.name, "Yangi Foydalanuvchi");
  assert.equal(res.data.user.role, "seeker");
  assert.equal("passwordHash" in res.data.user, false);
  assert.equal(JSON.stringify(res.data).includes(FAKE_HASH_PREFIX), false, "Parol xeshi javobga chiqmasligi kerak");
  assert.ok(client.cookie.startsWith("ishbor_token="));

  const me = await client.req("GET", "/api/auth/me");
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, "yangi.seeker@example.uz");

  // Dublikat email (boshqa registrda) — 409
  const dupClient = makeClient();
  const dup = await dupClient.req("POST", "/api/auth/register", {
    name: "Boshqa Odam",
    email: "yangi.seeker@example.uz",
    password: GOOD_PASSWORD,
    role: "seeker",
  });
  assert.equal(dup.status, 409);
  assert.ok(dup.data.fields.email);

  // Ish beruvchi ro'yxatdan o'tishi
  const emp = makeClient();
  const empRes = await emp.req("POST", "/api/auth/register", {
    name: "Kompaniya Rahbari",
    email: uniqueEmail("kompaniya.rahbari"),
    password: GOOD_PASSWORD,
    role: "employer",
    companyName: "Yangi Kompaniya MChJ",
  });
  assert.equal(empRes.status, 201);
  assert.equal(empRes.data.user.role, "employer");
  assert.equal(empRes.data.user.companyName, "Yangi Kompaniya MChJ");
});

test("Kirish, chiqish va noto'g'ri hisob ma'lumotlari", async () => {
  const guest = makeClient();
  const guestMe = await guest.req("GET", "/api/auth/me");
  assert.equal(guestMe.status, 200);
  assert.equal(guestMe.data.user, null);

  // Katta harflar bilan kirish ham ishlaydi
  const client = makeClient();
  const ok = await client.req("POST", "/api/auth/login", {
    email: "ISHQIDIRUVCHI@ISHBOR.UZ",
    password: DEMO_PASSWORD,
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.user.role, "seeker");
  assert.equal(ok.data.user.name, "Aziz Karimov");
  assert.equal(JSON.stringify(ok.data).includes(FAKE_HASH_PREFIX), false);

  const wrongPass = await makeClient().req("POST", "/api/auth/login", {
    email: "ishqidiruvchi@ishbor.uz",
    password: "XatoParol#2026",
  });
  assert.equal(wrongPass.status, 401);
  const unknown = await makeClient().req("POST", "/api/auth/login", {
    email: "hechkim@example.uz",
    password: "XatoParol#2026",
  });
  assert.equal(unknown.status, 401);
  assert.equal(
    wrongPass.data.error,
    unknown.data.error,
    "Mavjud va mavjud bo'lmagan email uchun bir xil xabar qaytishi kerak"
  );

  const badFormat = await makeClient().req("POST", "/api/auth/login", { email: "yoq", password: "" });
  assert.equal(badFormat.status, 400);
  assert.ok(badFormat.data.fields.email);
  assert.ok(badFormat.data.fields.password);

  const logout = await client.req("POST", "/api/auth/logout");
  assert.equal(logout.status, 200);
  assert.equal(client.cookie, "", "Cookie tozalanishi kerak");
  const afterLogout = await client.req("GET", "/api/auth/me");
  assert.equal(afterLogout.data.user, null);
});

// ===========================================================================
// 3. Parolni email orqali tiklash
// ===========================================================================

test("Parolni tiklash: kod yuborish, xato urinishlar va muvaffaqiyatli yangilash", async () => {
  const { client, email } = await registerUser({
    name: "Reset Foydalanuvchi",
    email: uniqueEmail("reset.user"),
  });

  // Mavjud bo'lmagan email uchun ham bir xil javob, kod ko'rsatilmaydi
  const unknown = await makeClient().req("POST", "/api/auth/forgot-password", {
    email: "mavjud.emas@example.uz",
  });
  assert.equal(unknown.status, 200);
  assert.ok(unknown.data.message.includes("Agar bu email"));
  assert.equal(unknown.data.devCode, undefined);

  const badEmail = await makeClient().req("POST", "/api/auth/forgot-password", { email: "yoq" });
  assert.equal(badEmail.status, 400);
  assert.ok(badEmail.data.fields.email);

  const forgot = await client.req("POST", "/api/auth/forgot-password", { email });
  assert.equal(forgot.status, 200);
  assert.match(forgot.data.devCode, /^\d{6}$/);
  const code = forgot.data.devCode;

  // 60 soniya ichida qayta so'ralsa yangi kod yuborilmaydi
  const again = await makeClient().req("POST", "/api/auth/forgot-password", { email });
  assert.equal(again.status, 200);
  assert.equal(again.data.devCode, undefined);

  // Noto'g'ri kod — urinishlar soni kamayadi
  const wrongCode = code === "000000" ? "111111" : "000000";
  const wrong = await client.req("POST", "/api/auth/reset-password", {
    email,
    code: wrongCode,
    newPassword: NEW_PASSWORD,
  });
  assert.equal(wrong.status, 400);
  assert.ok(wrong.data.fields.code.includes("Yana 4 ta urinish"));

  // Zaif yangi parol — kod urinishi sarflanmaydi
  const weak = await client.req("POST", "/api/auth/reset-password", {
    email,
    code,
    newPassword: "password123",
  });
  assert.equal(weak.status, 400);
  assert.ok(weak.data.fields.newPassword);
  const stillFour = get("SELECT reset_attempts FROM users WHERE email = ?", [email]);
  assert.equal(stillFour.reset_attempts, 1, "Zaif parol urinishni oshirmasligi kerak");

  // Eski parolni yangi parol sifatida qo'yib bo'lmaydi
  const sameOld = await client.req("POST", "/api/auth/reset-password", {
    email,
    code,
    newPassword: GOOD_PASSWORD,
  });
  assert.equal(sameOld.status, 400);
  assert.ok(sameOld.data.fields.newPassword.includes("farq qilishi"));

  // To'g'ri kod + kuchli yangi parol
  const ok = await client.req("POST", "/api/auth/reset-password", {
    email,
    code,
    newPassword: NEW_PASSWORD,
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.message.includes("muvaffaqiyatli"));

  // Eski sessiya bekor bo'ladi
  const meAfter = await client.req("GET", "/api/auth/me");
  assert.equal(meAfter.data.user, null);

  // Kod qayta ishlatilmaydi
  const reused = await makeClient().req("POST", "/api/auth/reset-password", {
    email,
    code,
    newPassword: THIRD_PASSWORD,
  });
  assert.equal(reused.status, 400);

  // Eski parol endi ishlamaydi, yangisi ishlaydi
  const oldLogin = await makeClient().req("POST", "/api/auth/login", { email, password: GOOD_PASSWORD });
  assert.equal(oldLogin.status, 401);
  const newLogin = await makeClient().req("POST", "/api/auth/login", { email, password: NEW_PASSWORD });
  assert.equal(newLogin.status, 200);
  assert.equal(newLogin.data.user.email, email);
});

test("Parolni tiklash: 5 ta xato urinishdan keyin kod bekor bo'ladi, yangi kod so'rash mumkin", async () => {
  const { email } = await registerUser({ name: "Limit Foydalanuvchi", email: uniqueEmail("limit.user") });

  const first = await makeClient().req("POST", "/api/auth/forgot-password", { email });
  const code = first.data.devCode;
  assert.match(code, /^\d{6}$/);
  const wrongCode = code === "999999" ? "888888" : "999999";

  let lastMessage = "";
  for (let i = 1; i <= 5; i++) {
    const res = await makeClient().req("POST", "/api/auth/reset-password", {
      email,
      code: wrongCode,
      newPassword: NEW_PASSWORD,
    });
    assert.equal(res.status, 400);
    lastMessage = res.data.fields.code;
  }
  assert.ok(lastMessage.includes("Urinishlar tugadi"), `Kutilgan xabar: ${lastMessage}`);

  // Urinishlar tugagach darhol yangi kod so'rash mumkin
  const second = await makeClient().req("POST", "/api/auth/forgot-password", { email });
  assert.match(second.data.devCode || "", /^\d{6}$/);
  const ok = await makeClient().req("POST", "/api/auth/reset-password", {
    email,
    code: second.data.devCode,
    newPassword: NEW_PASSWORD,
  });
  assert.equal(ok.status, 200);
});

test("Parolni tiklash: muddati o'tgan kod rad etiladi", async () => {
  const { email } = await registerUser({ name: "Muddat Foydalanuvchi", email: uniqueEmail("muddat.user") });

  const forgot = await makeClient().req("POST", "/api/auth/forgot-password", { email });
  const code = forgot.data.devCode;
  run("UPDATE users SET reset_code_expires_at = ? WHERE email = ?", [
    new Date(Date.now() - 1000).toISOString(),
    email,
  ]);

  const expired = await makeClient().req("POST", "/api/auth/reset-password", {
    email,
    code,
    newPassword: NEW_PASSWORD,
  });
  assert.equal(expired.status, 400);
  assert.ok(expired.data.fields.code.includes("muddati tugagan"));
});

// ===========================================================================
// 4. Tizimdagi parolni almashtirish
// ===========================================================================

test("Parolni almashtirish boshqa qurilmalardagi sessiyalarni bekor qiladi", async () => {
  const email = uniqueEmail("change.user");
  const { client: deviceA } = await registerUser({ name: "Change Foydalanuvchi", email });
  const { client: deviceB } = await login(email, GOOD_PASSWORD);

  const wrongCurrent = await deviceA.req("POST", "/api/auth/change-password", {
    currentPassword: "XatoJoriy#2026",
    newPassword: NEW_PASSWORD,
  });
  assert.equal(wrongCurrent.status, 400);
  assert.ok(wrongCurrent.data.fields.currentPassword);

  const weakNew = await deviceA.req("POST", "/api/auth/change-password", {
    currentPassword: GOOD_PASSWORD,
    newPassword: "parol123",
  });
  assert.equal(weakNew.status, 400);
  assert.ok(weakNew.data.fields.newPassword);

  const ok = await deviceA.req("POST", "/api/auth/change-password", {
    currentPassword: GOOD_PASSWORD,
    newPassword: THIRD_PASSWORD,
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.message.includes("o'zgartirildi"));

  // Joriy qurilma yangi cookie bilan ishlashda davom etadi
  const meA = await deviceA.req("GET", "/api/auth/me");
  assert.equal(meA.data.user.email, email);

  // Ikkinchi qurilma esa tizimdan chiqariladi
  const meB = await deviceB.req("GET", "/api/auth/me");
  assert.equal(meB.data.user, null);

  // Eski parol ishlamaydi, yangisi ishlaydi
  assert.equal((await makeClient().req("POST", "/api/auth/login", { email, password: GOOD_PASSWORD })).status, 401);
  assert.equal((await makeClient().req("POST", "/api/auth/login", { email, password: THIRD_PASSWORD })).status, 200);
});

// ===========================================================================
// 5. Ish qidiruvchi imkoniyatlari
// ===========================================================================

test("Ish qidiruvchi: ariza yuborish, saqlash va profilni tahrirlash", async () => {
  const { client: seeker, user: seekerUser } = await registerUser({
    name: "Amaliy Seeker",
    email: uniqueEmail("amaliy.seeker"),
  });

  const frontendJob = (
    await makeClient().req("GET", `/api/jobs?search=${encodeURIComponent("Frontend dasturchi (React)")}`)
  ).data.items[0];
  const closedJob = get("SELECT id, title FROM jobs WHERE status = 'closed' LIMIT 1");

  // Qisqa xat rad etiladi
  const shortLetter = await seeker.req("POST", `/api/jobs/${frontendJob.id}/apply`, {
    coverLetter: "Salom",
  });
  assert.equal(shortLetter.status, 400);
  assert.ok(shortLetter.data.fields.coverLetter);

  // Yopilgan e'longa ariza yuborilmaydi
  const closedApply = await seeker.req("POST", `/api/jobs/${closedJob.id}/apply`, {
    coverLetter: "Men bu ishga juda mosman va tajribam yetarli darajada.",
  });
  assert.equal(closedApply.status, 400);

  // Muvaffaqiyatli ariza
  const coverLetter =
    "Assalomu alaykum! Men ushbu lavozimga katta qiziqish bilan ariza topshiryapman. Tajribam va ko'nikmalarim talablarga to'liq mos keladi.";
  const applied = await seeker.req("POST", `/api/jobs/${frontendJob.id}/apply`, { coverLetter });
  assert.equal(applied.status, 201);
  assert.equal(applied.data.application.status, "new");

  // Takroriy ariza — 409
  const duplicate = await seeker.req("POST", `/api/jobs/${frontendJob.id}/apply`, { coverLetter });
  assert.equal(duplicate.status, 409);

  // E'lon tafsilotida ariza holati ko'rinadi
  const detail = await seeker.req("GET", `/api/jobs/${frontendJob.id}`);
  assert.equal(detail.data.application.status, "new");
  assert.equal(detail.data.application.statusLabel, "Yangi");
  assert.equal(detail.data.isSaved, false);
  assert.equal(detail.data.isOwner, false);

  // Saqlash va saqlanganlardan olib tashlash
  const save = await seeker.req("POST", `/api/jobs/${frontendJob.id}/save`);
  assert.equal(save.status, 200);
  assert.equal(save.data.saved, true);
  assert.equal((await seeker.req("GET", `/api/jobs/${frontendJob.id}`)).data.isSaved, true);

  let savedList = await seeker.req("GET", "/api/seeker/saved");
  assert.equal(savedList.data.items.length, 1);
  assert.equal(savedList.data.items[0].id, frontendJob.id);
  assert.ok(savedList.data.items[0].savedAt);

  const unsave = await seeker.req("POST", `/api/jobs/${frontendJob.id}/save`);
  assert.equal(unsave.data.saved, false);
  savedList = await seeker.req("GET", "/api/seeker/saved");
  assert.equal(savedList.data.items.length, 0);

  const saveClosed = await seeker.req("POST", `/api/jobs/${closedJob.id}/save`);
  assert.equal(saveClosed.status, 400);

  // Arizalar ro'yxati
  const applications = await seeker.req("GET", "/api/seeker/applications");
  assert.equal(applications.status, 200);
  assert.equal(applications.data.items.length, 1);
  const item = applications.data.items[0];
  assert.equal(item.status, "new");
  assert.equal(item.job.title, frontendJob.title);
  assert.equal(item.job.companyName, "Novda Tech");
  assert.equal(item.coverLetter, coverLetter);

  // Profilni tahrirlash
  const badProfile = await seeker.req("PATCH", "/api/profile", {
    name: "A",
    phone: "abc",
    location: "Yo'q shahar",
    bio: "x".repeat(1001),
  });
  assert.equal(badProfile.status, 400);
  assert.ok(badProfile.data.fields.name);
  assert.ok(badProfile.data.fields.phone);
  assert.ok(badProfile.data.fields.location);
  assert.ok(badProfile.data.fields.bio);

  const updated = await seeker.req("PATCH", "/api/profile", {
    name: "Amaliy Seeker Yangilangan",
    phone: "+998 90 111 22 33",
    location: "Buxoro",
    bio: "Men yangi imkoniyatlar izlayotgan dasturchiman.",
    skills: "JavaScript, React, Node.js",
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.user.name, "Amaliy Seeker Yangilangan");
  assert.equal(updated.data.user.phone, "+998 90 111 22 33");
  assert.equal(updated.data.user.location, "Buxoro");
  assert.equal(updated.data.user.skills, "JavaScript, React, Node.js");
  assert.equal(updated.data.user.role, seekerUser.role);

  // Rolga mos bo'lmagan amallar taqiqlanadi
  assert.equal((await seeker.req("GET", "/api/employer/jobs")).status, 403);
  assert.equal((await seeker.req("GET", "/api/employer/jobs/1/applications")).status, 403);
  assert.equal((await seeker.req("PATCH", "/api/employer/applications/1", { status: "accepted" })).status, 403);
  const createJob = await seeker.req("POST", "/api/jobs", {});
  assert.equal(createJob.status, 403);
});

// ===========================================================================
// 6. Ish beruvchi imkoniyatlari
// ===========================================================================

test("Ish beruvchi: e'lon yaratish, tahrirlash, holat, arizalar va o'chirish", async () => {
  const { client: employer } = await registerUser({
    role: "employer",
    name: "Yangi Ishberuvchi",
    email: uniqueEmail("yangi.ishberuvchi"),
    companyName: "Sinov Kompaniya",
  });
  const { client: otherEmployer } = await login("ishberuvchi@ishbor.uz");

  // Bo'sh ro'yxat
  const initial = await employer.req("GET", "/api/employer/jobs");
  assert.equal(initial.status, 200);
  assert.equal(initial.data.items.length, 0);
  assert.equal(initial.data.stats.total, 0);

  // Noto'g'ri ma'lumotlar
  const invalid = await employer.req("POST", "/api/jobs", {});
  assert.equal(invalid.status, 400);
  for (const field of ["title", "category", "location", "employmentType", "experienceLevel", "description"]) {
    assert.ok(invalid.data.fields[field], `${field} maydoni xatosi ko'rsatilishi kerak`);
  }

  // Maosh chegaralari noto'g'ri
  const badSalary = await employer.req("POST", "/api/jobs", {
    title: "Sinov Test Lavozimi",
    category: "IT va dasturlash",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5_000_000,
    salaryMax: 3_000_000,
    description: "Bu sinov uchun yaratilgan ish tavsifi bo'lib, kamida o'ttiz belgidan iborat.",
    requirements: "JavaScript bilish",
    benefits: "Bepul tushlik",
  });
  assert.equal(badSalary.status, 400);
  assert.ok(badSalary.data.fields.salaryMax);

  // Muvaffaqiyatli yaratish
  const jobPayload = {
    title: "Sinov Test Lavozimi",
    category: "IT va dasturlash",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5_000_000,
    salaryMax: 8_000_000,
    description:
      "Bu sinov uchun yaratilgan ish tavsifi. Bu yerda lavozim vazifalari batafsil yozilgan bo'ladi.",
    requirements: "JavaScript bilish\nReact tajribasi\nJamoada ishlash",
    benefits: "Bepul tushlik\nSog'liq sug'urtasi",
  };
  const created = await employer.req("POST", "/api/jobs", jobPayload);
  assert.equal(created.status, 201, JSON.stringify(created.data));
  const job = created.data.job;
  assert.equal(job.status, "active");
  assert.equal(job.companyName, "Sinov Kompaniya");
  assert.equal(job.salaryMin, 5_000_000);
  assert.equal(job.salaryMax, 8_000_000);

  // Ommaviy ro'yxatda paydo bo'ldi
  const publicSearch = await makeClient().req("GET", `/api/jobs?search=${encodeURIComponent("Sinov Test Lavozimi")}`);
  assert.equal(publicSearch.data.total, 1);
  assert.equal(publicSearch.data.items[0].id, job.id);

  // Tahrirlash (egasi)
  const updated = await employer.req("PUT", `/api/jobs/${job.id}`, {
    ...jobPayload,
    title: "Sinov Test Lavozimi (yangilangan)",
    salaryMax: 9_000_000,
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.job.title, "Sinov Test Lavozimi (yangilangan)");
  assert.equal(updated.data.job.salaryMax, 9_000_000);

  // Boshqa ish beruvchi tahrirlay olmaydi
  const foreignUpdate = await otherEmployer.req("PUT", `/api/jobs/${job.id}`, jobPayload);
  assert.equal(foreignUpdate.status, 403);
  assert.equal((await otherEmployer.req("PATCH", `/api/jobs/${job.id}/status`, { status: "closed" })).status, 403);
  assert.equal((await otherEmployer.req("DELETE", `/api/jobs/${job.id}`)).status, 403);

  // E'lonni yopish
  const closed = await employer.req("PATCH", `/api/jobs/${job.id}/status`, { status: "closed" });
  assert.equal(closed.status, 200);
  assert.equal(closed.data.job.status, "closed");
  const hidden = await makeClient().req("GET", `/api/jobs?search=${encodeURIComponent("Sinov Test Lavozimi")}`);
  assert.equal(hidden.data.total, 0);

  // Yopilgan e'longa ariza yuborib bo'lmaydi
  const { client: seeker, user: applicantUser } = await registerUser({
    name: "Ariza Yuboruvchi",
    email: uniqueEmail("ariza.yuboruvchi"),
  });
  const applyClosed = await seeker.req("POST", `/api/jobs/${job.id}/apply`, {
    coverLetter: "Men bu bo'sh o'rin uchun juda mos nomzodman, tajribam katta.",
  });
  assert.equal(applyClosed.status, 400);

  // Qayta ochish
  const reopened = await employer.req("PATCH", `/api/jobs/${job.id}/status`, { status: "active" });
  assert.equal(reopened.status, 200);
  assert.equal(reopened.data.job.status, "active");

  // Ariza yuborish
  const application = await seeker.req("POST", `/api/jobs/${job.id}/apply`, {
    coverLetter: "Assalomu alaykum! Men bu bo'sh o'rin uchun juda mos nomzodman, tajribam katta.",
  });
  assert.equal(application.status, 201);

  // Ish beruvchi panelida ko'rinadi
  const dash = await employer.req("GET", "/api/employer/jobs");
  assert.equal(dash.data.items.length, 1);
  assert.equal(dash.data.items[0].applicationsCount, 1);
  assert.equal(dash.data.items[0].newApplicationsCount, 1);
  assert.equal(dash.data.stats.applications, 1);
  assert.equal(dash.data.stats.newApplications, 1);

  const applicants = await employer.req("GET", `/api/employer/jobs/${job.id}/applications`);
  assert.equal(applicants.status, 200);
  assert.equal(applicants.data.items.length, 1);
  assert.equal(applicants.data.counts.all, 1);
  assert.equal(applicants.data.counts.new, 1);
  const applicant = applicants.data.items[0];
  assert.equal(applicant.applicant.name, "Ariza Yuboruvchi");
  assert.equal(applicant.applicant.email, applicantUser.email);
  assert.equal("passwordHash" in applicant.applicant, false);

  // Status bo'yicha filtr
  const filteredNew = await employer.req("GET", `/api/employer/jobs/${job.id}/applications?status=new`);
  assert.equal(filteredNew.data.items.length, 1);
  const filteredRejected = await employer.req("GET", `/api/employer/jobs/${job.id}/applications?status=rejected`);
  assert.equal(filteredRejected.data.items.length, 0);

  // Ariza holatini yangilash
  const invalidStatus = await employer.req("PATCH", `/api/employer/applications/${applicant.id}`, {
    status: "unknown",
  });
  assert.equal(invalidStatus.status, 400);

  const reviewed = await employer.req("PATCH", `/api/employer/applications/${applicant.id}`, {
    status: "reviewed",
  });
  assert.equal(reviewed.status, 200);
  assert.equal(reviewed.data.application.status, "reviewed");

  const accepted = await employer.req("PATCH", `/api/employer/applications/${applicant.id}`, {
    status: "accepted",
  });
  assert.equal(accepted.data.application.statusLabel, "Qabul qilingan");

  // Boshqa ish beruvchi bu arizani o'zgartira olmaydi
  const foreignApplicants = await otherEmployer.req("GET", `/api/employer/jobs/${job.id}/applications`);
  assert.equal(foreignApplicants.status, 403);
  const foreignPatch = await otherEmployer.req("PATCH", `/api/employer/applications/${applicant.id}`, {
    status: "rejected",
  });
  assert.equal(foreignPatch.status, 403);

  // Ish qidiruvchi yangilangan holatni ko'radi
  const seekerApps = await seeker.req("GET", "/api/seeker/applications");
  assert.equal(seekerApps.data.items[0].status, "accepted");

  // E'lonni o'chirish
  const deleted = await employer.req("DELETE", `/api/jobs/${job.id}`);
  assert.equal(deleted.status, 200);
  assert.equal((await employer.req("GET", `/api/jobs/${job.id}`)).status, 404);
  assert.equal((await employer.req("GET", "/api/employer/jobs")).data.items.length, 0);
  assert.equal((await seeker.req("GET", "/api/seeker/applications")).data.items.length, 0);
});

test("Ish beruvchi profilini tahrirlash", async () => {
  const { client: employer } = await registerUser({
    role: "employer",
    name: "Profil Ishberuvchi",
    email: uniqueEmail("profil.ishberuvchi"),
    companyName: "Profil Kompaniya",
  });

  const bad = await employer.req("PATCH", "/api/profile", {
    name: "Profil Ishberuvchi",
    phone: "+998 71 123 45 67",
    location: "Toshkent",
    companyName: "",
    companyWebsite: "javascript:alert(1)",
    companySize: "Juda katta",
    companyDescription: "x".repeat(1501),
  });
  assert.equal(bad.status, 400);
  assert.ok(bad.data.fields.companyName);
  assert.ok(bad.data.fields.companyWebsite);
  assert.ok(bad.data.fields.companySize);
  assert.ok(bad.data.fields.companyDescription);

  const ok = await employer.req("PATCH", "/api/profile", {
    name: "Profil Ishberuvchi",
    phone: "+998 71 123 45 67",
    location: "Toshkent",
    companyName: "Profil Kompaniya Yangi",
    companyWebsite: "profil.uz",
    companySize: "11–50 xodim",
    companyDescription: "Biz zamonaviy texnologiyalar bilan ishlaydigan jamoamiz.",
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.user.companyName, "Profil Kompaniya Yangi");
  assert.equal(ok.data.user.companyWebsite, "https://profil.uz/");
  assert.equal(ok.data.user.companySize, "11–50 xodim");
});

// ===========================================================================
// 7. Demo hisoblar va ruxsatlar
// ===========================================================================

test("Demo ma'lumotlar: ish qidiruvchi va ish beruvchi panellari", async () => {
  const { client: seeker } = await login("ishqidiruvchi@ishbor.uz");
  const seekerApps = await seeker.req("GET", "/api/seeker/applications");
  assert.equal(seekerApps.status, 200);
  assert.equal(seekerApps.data.items.length, 3);
  const statuses = seekerApps.data.items.map((a) => a.status).sort();
  assert.deepEqual(statuses, ["accepted", "new", "reviewed"]);

  const saved = await seeker.req("GET", "/api/seeker/saved");
  assert.equal(saved.data.items.length, 2);

  const { client: employer } = await login("ishberuvchi@ishbor.uz");
  const dash = await employer.req("GET", "/api/employer/jobs");
  assert.equal(dash.data.items.length, 4);
  assert.equal(dash.data.stats.active, 4);
  assert.ok(dash.data.stats.applications >= 2);
  assert.ok(dash.data.stats.newApplications >= 1);

  const frontendJob = dash.data.items.find((j) => j.title === "Frontend dasturchi (React)");
  const applicants = await employer.req("GET", `/api/employer/jobs/${frontendJob.id}/applications`);
  const aziz = applicants.data.items.find((a) => a.applicant.name === "Aziz Karimov");
  assert.ok(aziz, "Demo ish qidiruvchining arizasi ko'rinishi kerak");
  assert.equal(aziz.applicant.skills.includes("React"), true);
  assert.equal(aziz.status, "reviewed");
  assert.equal("passwordHash" in aziz.applicant, false);
});

test("Mehmonlar uchun himoyalangan manzillar 401 qaytaradi", async () => {
  const guest = makeClient();
  const checks = [
    ["GET", "/api/seeker/applications"],
    ["GET", "/api/seeker/saved"],
    ["GET", "/api/employer/jobs"],
    ["POST", "/api/jobs"],
    ["POST", "/api/jobs/1/apply"],
    ["POST", "/api/jobs/1/save"],
    ["PATCH", "/api/profile"],
    ["POST", "/api/auth/change-password"],
  ];
  for (const [method, url] of checks) {
    const res = await guest.req(method, url, method === "GET" ? undefined : {});
    assert.equal(res.status, 401, `${method} ${url} 401 qaytarishi kerak`);
  }
});

test("Soxta token va buzilgan JSON bilan ishlash", async () => {
  const client = makeClient();
  client.cookie = "ishbor_token=soxta.token.qiymati";
  const me = await client.req("GET", "/api/auth/me");
  assert.equal(me.status, 200);
  assert.equal(me.data.user, null);

  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{buzilgan json",
  });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.ok(data.error.includes("noto'g'ri formatda"));
});
