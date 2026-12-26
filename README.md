# IshBor — ish e'lonlari portali

**IshBor** — O'zbekistondagi ish qidiruvchilar va ish beruvchilarni bog'lovchi zamonaviy, tekin va to'liq ishlaydigan ish e'lonlari sayti. Bir hisob bilan siz yo ish qidiruvchi (vakansiyalarni ko'rish, saqlash, ariza yuborish), yo ish beruvchi (e'lon joylash, nomzodlar arizalarini boshqarish) sifatida foydalanishingiz mumkin.

> Repozitoriy: <https://github.com/akramovahror722-coder/ishbor-portal>

## Asosiy imkoniyatlar

- **Vakansiyalar ro'yxati**: 12 ta yo'nalish, 14 ta hudud, bandlik turi va tajriba bo'yicha filtrlar, qidiruv, saralash, sahifalash. Barcha filtrlar URL'da saqlanadi (havolani ulashish mumkin).
- **E'lon sahifasi**: to'liq tavsif, talablar, imtiyozlar, kompaniya ma'lumoti, o'xshash e'lonlar.
- **Ish qidiruvchi uchun**: e'lonlarni saqlash, qisqa xat bilan ariza yuborish, arizalar holatini kuzatish (Yangi / Ko'rib chiqilgan / Qabul qilingan / Rad etilgan), saqlanganlar ro'yxati, profil (ko'nikmalar, bio, telefon, hudud).
- **Ish beruvchi uchun**: e'lon yaratish, tahrirlash, yopish/qayta ochish, o'chirish; kelgan arizalarni ko'rish, holat bo'yicha filtrlash va nomzod holatini o'zgartirish; kompaniya profili.
- **Xavfsiz autentifikatsiya**: email + parol, `httpOnly` cookie'dagi JWT, parolning kuchliligi jonli tekshiriladi (kamida 8 belgi, katta/kichik harf, raqam, maxsus belgi, mashhur va shaxsiy ma'lumotga aloqador parollar rad etiladi), kuchli parol taklif qilinadi yoki yaratib beriladi.
- **Parolni tiklash**: emailga 6 xonali kod yuboriladi (10 daqiqa amal qiladi, 5 urinish, 60 soniyalik qayta yuborish taymeri). Email xizmati sozlanmagan bo'lsa, sinov rejimida kod saytning o'zida ko'rsatiladi.
- **Zamonaviy, sodda dizayn**: yorqin, "neon/cyber" emas — ozoda oq-kulrang fon, indigo va sariq urg'u ranglar, mobil qurilmalarga to'liq moslashgan.
- **Xavfsizlik**: scrypt bilan parol xeshlash, helmet + CSP (production), so'rovlar chastotasi chegarasi (rate limiting), login/parolni tiklashda urinishlar cheklovi, token versiyasi (parol o'zgarganda eski sessiyalar bekor bo'ladi).

## Texnologiyalar

| Qism | Texnologiya |
| --- | --- |
| Backend | Node.js (>= 22.13), Express 4, `node:sqlite` (`DatabaseSync`), JWT, helmet, nodemailer |
| Frontend | React 19, Vite 6, React Router 7, lucide-react, sof CSS (design system) |
| Umumiy | `shared/` — kategoriyalar, hududlar, parol siyosati (backend va frontend bir xil qoidalarni ishlatadi) |
| Testlar | `node --test` (backend API + parol siyosati) |

## Loyiha tuzilishi

```
.
├── backend/            # Express API + SQLite + email
│   ├── src/
│   │   ├── routes/     # auth, jobs, seeker, employer, profile, meta
│   │   ├── middleware/ # auth, rateLimit, error
│   │   ├── services/   # mailer (Resend / Brevo / SMTP / console)
│   │   ├── utils/      # password, tokens, validators, mappers
│   │   ├── config.js   # muhit o'zgaruvchilari
│   │   ├── db.js       # SQLite sxemasi
│   │   ├── seed.js     # demo ma'lumotlar
│   │   └── app.js      # Express ilovasi (API + frontend dist)
│   └── test/           # API va parol siyosati testlari
├── frontend/           # React + Vite sayti
│   ├── src/
│   │   ├── pages/      # Home, Jobs, JobDetail, Login, Register, ForgotPassword, Dashboard, Profile, EmployerDashboard, JobForm, JobApplicants, NotFound
│   │   ├── components/ # Navbar, Footer, JobCard, Modal, PasswordField, ...
│   │   ├── styles/     # base, layout, home, auth, jobs, dashboard
│   │   └── lib/        # api, auth, format, catalog
│   └── dist/           # build natijasi (backend tomonidan tarqatiladi)
├── shared/             # umumiy konstantalar va parol siyosati
├── render.yaml         # Render Blueprint (bepul tarif)
├── .env.example        # muhit o'zgaruvchilari namunasi
└── package.json        # workspaces + umumiy skriptlar
```

## Demo hisoblar

Sayt birinchi ishga tushganda demo ma'lumotlar bilan to'ldiriladi (31 ta e'lon, 14 ta foydalanuvchi, arizalar va saqlangan e'lonlar). Kirish sahifasida **bir marta bosish bilan demo hisobga kirish** tugmalari ham bor.

| Rol | Email | Parol |
| --- | --- | --- |
| Ish qidiruvchi | `ishqidiruvchi@ishbor.uz` | `DemoParol#2026` |
| Ish beruvchi | `ishberuvchi@ishbor.uz` | `DemoParol#2026` |

> Demo ma'lumotlar faqat baza bo'sh bo'lganda yoziladi (`SEED_DEMO=true`).

## Lokal ishga tushirish

Talab: **Node.js 22.13+** (loyiha Node 24 va 26 da sinovdan o'tgan).

```bash
npm install
npm run build        # frontend/dist ni yig'adi
npm start            # http://localhost:5000 — API + sayt birga
```

Ishlab chiqish rejimi (ikkita terminal):

```bash
npm run dev:backend   # http://localhost:5000 (node --watch)
npm run dev:frontend  # http://localhost:5173 (Vite, /api -> 5000 proxy)
```

Foydali skriptlar:

```bash
npm test              # backend testlari (parol siyosati + API)
npm run seed -w backend   # bazani demo ma'lumotlar bilan qayta to'ldirish
```

## Muhit o'zgaruvchilari

To'liq ro'yxat va izohlar [`.env.example`](./.env.example) faylida. Eng muhimlari:

| O'zgaruvchi | Vazifasi | Standart |
| --- | --- | --- |
| `PORT`, `HOST` | Server manzili | `5000`, `0.0.0.0` |
| `NODE_ENV` | Rejim (`production` da secure cookie, CSP, trust proxy) | `development` |
| `DB_PATH` | SQLite fayli yo'li | `backend/data/ishbor.db` (Render'da `/tmp/ishbor.db`) |
| `SEED_DEMO` | Bo'sh bazani demo ma'lumot bilan to'ldirish | `true` |
| `JWT_SECRET` | JWT imzolash kaliti | dev'da standart, prod'da majburiy tavsiya |
| `APP_URL` | Saytning tashqi manzili | bo'sh |
| `DEV_EXPOSE_RESET_CODE` | Parolni tiklash kodini javobda qaytarish (sinov) | prod'da `false`, boshqa rejimlarda `true` |
| `RATE_LIMIT_DISABLED` | So'rovlar chegarasini o'chirish | testlarda `true` |
| `EMAIL_PROVIDER` | `resend`, `brevo`, `smtp`, `console` | avtomatik aniqlanadi |
| `MAIL_FROM` | Yuboruvchi manzil | `IshBor <onboarding@resend.dev>` |
| `RESEND_API_KEY` / `BREVO_API_KEY` | Resend / Brevo kalitlari | — |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Oddiy SMTP | — |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Gmail orqali yuborish | — |

### Emailni bepul sozlash

Parolni tiklash kodi haqiqiy pochtaga borishi uchun quyidagilardan birini tanlang (barchasi bepul tarifga ega):

1. **Brevo** (kuniga 300 ta xat) — brevo.com'da hisob oching, yuboruvchi Gmail manzilingizni tasdiqlang, API kalit yarating va Render'da `BREVO_API_KEY`, `MAIL_FROM`, `EMAIL_PROVIDER=brevo` ni kiriting.
2. **Resend** (kuniga 100 ta xat) — `RESEND_API_KEY` va `MAIL_FROM` (domen bo'lmasa `IshBor <onboarding@resend.dev>`).
3. **Gmail SMTP** — Google hisobingizda 2 bosqichli tekshiruv yoqib, "App password" yarating va `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `MAIL_FROM` ni kiriting.

Kalitlar qo'shilmasa, sayt `console` rejimida ishlaydi: kod server logiga chiqadi va (agar `DEV_EXPOSE_RESET_CODE=true` bo'lsa) saytdagi "Sinov rejimi" blokida ko'rinadi.

## Render'ga bepul joylashtirish

Loyihada tayyor [`render.yaml`](./render.yaml) Blueprint mavjud: bitta web-service (API + qurilgan frontend), `free` tarif, `frankfurt` hududi, `/api/health` health-check.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/akramovahror722-coder/ishbor-portal)

1. Yuqoridagi **Deploy to Render** tugmasini bosing (yoki GitHub'dagi repo'ni ochib, Render'dagi **New → Blueprint** bo'limidan shu repo'ni ulang).
2. Render `render.yaml` asosida servisni o'zi yaratadi. `JWT_SECRET` avtomatik generatsiya qilinadi, `NODE_VERSION=24`, `DB_PATH=/tmp/ishbor.db`, `SEED_DEMO=true`.
3. Email uchun ixtiyoriy `sync:false` maydonlarni to'ldirish mumkin (keyin ham "Environment" bo'limida o'zgartirish mumkin).
4. **Create / Apply** — bir necha daqiqadan so'ng sayt `https://<servis-nomi>.onrender.com` manzilida ochiladi.

Muhim eslatmalar (bepul tarif):

- Render'ning bepul web-service'i 15 daqiqa harakatsizlikdan keyin "uxlab qoladi" — birinchi ochilish 30–50 soniya olishi mumkin.
- Bepul tarifda doimiy disk yo'q: `/tmp/ishbor.db` servis qayta ishga tushganda (deploy, uyqudan uyg'onish) yangilanadi va demo ma'lumotlar qayta yoziladi. Doimiy saqlash kerak bo'lsa, Render'ning pullik Disk xizmatidan yoki tashqi bazadan (masalan, Neon Postgres) foydalanish kerak bo'ladi.
- Agar Render Blueprint'dagi `ishbor-portal` nomi band bo'lsa, nomni o'zgartiring (masalan, `ishbor-<ismingiz>`).

## Testlar

```bash
npm test
```

- `backend/test/password-policy.test.js` — parol kuchliligi qoidalari, mashhur/shaxsiy parollarni rad etish, taklif generatsiyasi.
- `backend/test/api.test.js` — ro'yxatdan o'tish/kirish, e'lonlar, saqlash, ariza yuborish va holatini o'zgartirish, huquqlarni tekshirish, parolni tiklash, rate limit va boshqalar.

Qo'shimcha ravishda butun sayt brauzerda (Playwright, Chromium) 32 ta stsenariy bo'yicha sinovdan o'tkazilgan: bosh sahifa, filtrlar, ro'yxatdan o'tish va parol siyosati, ish qidiruvchi va ish beruvchi oqimlari, parolni tiklash, mobil ko'rinish va 404 sahifasi.

## API qisqacha

Barcha javoblar JSON; autentifikatsiya `ishbor_token` (httpOnly cookie) orqali.

| Metod | Yo'l | Tavsif |
| --- | --- | --- |
| `GET` | `/api/health` | Health-check |
| `GET` | `/api/meta` | Kategoriyalar, hududlar, konstantalar |
| `POST` | `/api/auth/register` | Ro'yxatdan o'tish (seeker/employer) |
| `POST` | `/api/auth/login` / `logout` | Kirish / chiqish |
| `GET` | `/api/auth/me` | Joriy foydalanuvchi |
| `POST` | `/api/auth/forgot-password` | 6 xonali kod yuborish |
| `POST` | `/api/auth/reset-password` | Kod + yangi parol |
| `GET` | `/api/jobs` | E'lonlar ro'yxati (filtr, qidiruv, saralash, sahifalash) |
| `GET` | `/api/jobs/:id` | Bitta e'lon |
| `POST` | `/api/jobs/:id/save` | Saqlash / saqlanganlardan olish (seeker) |
| `POST` | `/api/jobs/:id/apply` | Ariza yuborish (seeker) |
| `GET` | `/api/seeker/dashboard` | Shaxsiy kabinet ma'lumotlari |
| `GET`/`PUT` | `/api/profile` | Profilni ko'rish / tahrirlash |
| `POST` | `/api/profile/password` | Parolni o'zgartirish |
| `GET`/`POST` | `/api/employer/jobs` | O'z e'lonlari / yangi e'lon |
| `PUT`/`DELETE` | `/api/employer/jobs/:id` | Tahrirlash / o'chirish |
| `PATCH` | `/api/employer/jobs/:id/status` | Yopish / qayta ochish |
| `GET` | `/api/employer/jobs/:id/applications` | Kelgan arizalar (holat filtri bilan) |
| `PATCH` | `/api/employer/applications/:id` | Ariza holatini o'zgartirish |

---

© 2026 IshBor. O'zbekistonda mehr bilan yaratilgan.
