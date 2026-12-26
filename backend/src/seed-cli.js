// Demo ma'lumotlarni qo'lda yuklash: `npm run seed -w backend -- --force`
import { getDb } from "./db.js";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, seedDatabase } from "./seed.js";

const db = getDb();
const force = process.argv.includes("--force");
const seeded = seedDatabase(db, { force });

if (seeded) {
  console.log("Demo ma'lumotlar muvaffaqiyatli yuklandi.");
  console.log(`  Ish qidiruvchi: ${DEMO_ACCOUNTS.seeker} / ${DEMO_PASSWORD}`);
  console.log(`  Ish beruvchi:   ${DEMO_ACCOUNTS.employer} / ${DEMO_PASSWORD}`);
} else {
  console.log("Bazada ma'lumotlar allaqachon mavjud. Majburiy qayta yozish uchun --force ni qo'shing.");
}
