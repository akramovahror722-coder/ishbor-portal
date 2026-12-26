import { hashPassword } from "./utils/password.js";

export const DEMO_PASSWORD = "DemoParol#2026";
export const DEMO_ACCOUNTS = {
  seeker: "ishqidiruvchi@ishbor.uz",
  employer: "ishberuvchi@ishbor.uz",
};

function ago(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const EMPLOYERS = [
  {
    key: "novda",
    name: "Dilshod Rahimov",
    email: DEMO_ACCOUNTS.employer,
    companyName: "Novda Tech",
    companyWebsite: "https://novdatech.uz",
    companySize: "11–50 xodim",
    location: "Toshkent",
    phone: "+998 71 200 10 20",
    companyDescription:
      "Novda Tech — Toshkentda joylashgan mahsulot kompaniyasi. Biz veb va mobil ilovalar yaratamiz, mijozlarimizga g'oyadan tayyor mahsulotgacha bo'lgan yo'lda hamrohlik qilamiz. Jamoamizda 30 dan ortiq dasturchi va dizayner ishlaydi.",
    createdAt: 240,
  },
  {
    key: "yashil",
    name: "Malika Karimova",
    email: "hr@yashilmakon.uz",
    companyName: "Yashil Makon",
    companyWebsite: "https://yashilmakon.uz",
    companySize: "11–50 xodim",
    location: "Toshkent",
    phone: "+998 71 205 30 40",
    companyDescription:
      "Yashil Makon — brendlar uchun ijtimoiy tarmoq va kontent strategiyalarini yaratuvchi kreativ agentlik. Biz yorqin g'oyalar va samarali reklama orqali bizneslarning o'sishiga yordam beramiz.",
    createdAt: 210,
  },
  {
    key: "tezyetkaz",
    name: "Jasur Toshmatov",
    email: "hr@tezyetkaz.uz",
    companyName: "TezYetkaz",
    companyWebsite: "https://tezyetkaz.uz",
    companySize: "51–200 xodim",
    location: "Toshkent",
    phone: "+998 71 202 50 60",
    companyDescription:
      "TezYetkaz — Toshkent va yirik shaharlarda tez yetkazib berish xizmatini ko'rsatuvchi logistika kompaniyasi. Har kuni minglab buyurtmalarni o'z vaqtida manzilga yetkazamiz.",
    createdAt: 200,
  },
  {
    key: "bilimnuri",
    name: "Zilola Yusupova",
    email: "info@bilimnuri.uz",
    companyName: "Bilim Nuri",
    companyWebsite: "https://bilimnuri.uz",
    companySize: "11–50 xodim",
    location: "Samarqand",
    phone: "+998 66 233 10 10",
    companyDescription:
      "Bilim Nuri — bolalar va kattalar uchun zamonaviy o'quv markazi. Biz matematika, ingliz tili va dasturlashdan sifatli ta'lim beramiz, har bir o'quvchining salohiyatini ochishga yordam beramiz.",
    createdAt: 190,
  },
  {
    key: "medcare",
    name: "Nodira Saidova",
    email: "hr@medcare.uz",
    companyName: "MedCare Klinika",
    companyWebsite: "https://medcare.uz",
    companySize: "51–200 xodim",
    location: "Toshkent",
    phone: "+998 71 203 40 50",
    companyDescription:
      "MedCare — zamonaviy diagnostika uskunalari bilan jihozlangan xususiy tibbiyot klinikasi. Tajribali shifokorlar jamoasi bemorlarga yuqori sifatli tibbiy xizmat ko'rsatadi.",
    createdAt: 180,
  },
  {
    key: "hisobpro",
    name: "Aziza Mirzayeva",
    email: "hr@hisobpro.uz",
    companyName: "HisobPro",
    companyWebsite: "https://hisobpro.uz",
    companySize: "1–10 xodim",
    location: "Toshkent",
    phone: "+998 71 204 60 70",
    companyDescription:
      "HisobPro — kichik va o'rta biznesga buxgalteriya hisobi hamda moliyaviy maslahat xizmatlarini ko'rsatuvchi kompaniya. Biz soliq hisobotlarini oson va tushunarli qilamiz.",
    createdAt: 170,
  },
  {
    key: "hunar",
    name: "Sardor Aliyev",
    email: "salom@hunarstudio.uz",
    companyName: "Hunar Studio",
    companyWebsite: "https://hunarstudio.uz",
    companySize: "1–10 xodim",
    location: "Toshkent",
    phone: "+998 90 555 77 88",
    companyDescription:
      "Hunar Studio — brending, grafik dizayn va video ishlab chiqarish bilan shug'ullanuvchi ijodiy studiya. Har bir loyihaga alohida yondashamiz va brendning o'ziga xosligini ochamiz.",
    createdAt: 150,
  },
  {
    key: "oltinnon",
    name: "Bekzod Ergashev",
    email: "ish@oltinnon.uz",
    companyName: "Oltin Non",
    companyWebsite: "",
    companySize: "11–50 xodim",
    location: "Toshkent",
    phone: "+998 71 206 80 90",
    companyDescription:
      "Oltin Non — milliy va yevropa taomlarini taklif etuvchi shinavanda restoran. Yangi tayyorlangan nonlar, mazali taomlar va iliq xizmat — bizning brendimiz.",
    createdAt: 140,
  },
  {
    key: "yorqin",
    name: "Rustam Qodirov",
    email: "hr@yorqinenergiya.uz",
    companyName: "Yorqin Energiya",
    companyWebsite: "https://yorqinenergiya.uz",
    companySize: "51–200 xodim",
    location: "Toshkent",
    phone: "+998 71 207 11 22",
    companyDescription:
      "Yorqin Energiya — quyosh panellari va energiya tejamkor yechimlar bilan shug'ullanuvchi muhandislik kompaniyasi. Biz yashil energiyani har bir xonadonga olib kirishni maqsad qilganmiz.",
    createdAt: 130,
  },
  {
    key: "smartsavdo",
    name: "Feruza Abdullayeva",
    email: "hr@smartsavdo.uz",
    companyName: "Smart Savdo",
    companyWebsite: "https://smartsavdo.uz",
    companySize: "11–50 xodim",
    location: "Toshkent",
    phone: "+998 71 208 33 44",
    companyDescription:
      "Smart Savdo — uy texnikasi va elektronika mahsulotlarini sotuvchi chakana savdo tarmog'i. Mijozlarimizga sifatli mahsulot va tezkor xizmatni taklif qilamiz.",
    createdAt: 120,
  },
];

const SEEKERS = [
  {
    key: "aziz",
    name: "Aziz Karimov",
    email: DEMO_ACCOUNTS.seeker,
    phone: "+998 90 123 45 67",
    location: "Toshkent",
    bio: "Frontend dasturchi. Zamonaviy, tez va qulay veb-ilovalar yaratishni yaxshi ko'raman. React va JavaScript bilan 2 yildan ortiq ishlayman, yangi texnologiyalarni o'rganishga doim tayyorman.",
    skills: "JavaScript, React, HTML, CSS, Git, Ingliz tili (B2)",
    createdAt: 60,
  },
  {
    key: "madina",
    name: "Madina Rahimova",
    email: "madina@ishbor.uz",
    phone: "+998 91 234 56 78",
    location: "Samarqand",
    bio: "Marketing va ijtimoiy tarmoqlar bo'yicha mutaxassis. Kontent-reja tuzish, matn yozish va auditoriyani o'stirish bo'yicha tajribam bor.",
    skills: "SMM, Kontent-reja, Copywriting, Canva, Instagram, Telegram",
    createdAt: 55,
  },
  {
    key: "temur",
    name: "Temur Aliyev",
    email: "temur@ishbor.uz",
    phone: "+998 93 345 67 89",
    location: "Toshkent",
    bio: "Buxgalter va moliyaviy tahlilchi. Soliq hisobotlari, moliyaviy modellashtirish va xarajatlarni optimallashtirish bilan shug'ullanganman.",
    skills: "1C, Excel, Soliq hisoboti, Moliyaviy tahlil, Buxgalteriya",
    createdAt: 50,
  },
  {
    key: "dilnoza",
    name: "Dilnoza Yusupova",
    email: "dilnoza@ishbor.uz",
    phone: "+998 94 456 78 90",
    location: "Toshkent",
    bio: "UI/UX va brend dizayneri. Foydalanuvchi uchun qulay interfeyslar va esda qoladigan brend uslublarini yarataman.",
    skills: "Figma, UI/UX, Brending, Photoshop, Illustrator, Video-montaj",
    createdAt: 45,
  },
];

function job(data) {
  return {
    status: "active",
    ...data,
    requirements: data.requirements.join("\n"),
    benefits: data.benefits.join("\n"),
  };
}

const JOBS = [
  job({
    key: "frontend",
    employer: "novda",
    title: "Frontend dasturchi (React)",
    category: "IT va dasturlash",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 7,
    salaryMax: 12,
    daysAgo: 0.1,
    description:
      "Novda Tech jamoasi tajribali Frontend dasturchini izlaydi. Siz mijozlarimiz uchun zamonaviy, tez va qulay veb-ilovalar yaratasiz.\n\nBizda siz dizaynerlar va backend dasturchilar bilan yaqindan hamkorlik qilasiz, yozgan kodingiz esa minglab foydalanuvchilarga xizmat qiladi.",
    requirements: [
      "React va JavaScript bo'yicha kamida 1 yillik amaliy tajriba",
      "HTML, CSS va mobil qurilmalarga mos dizaynni yaxshi bilish",
      "REST API bilan ishlash tajribasi",
      "Git versiya nazorati tizimidan foydalana olish",
      "Mas'uliyatlilik va jamoada ishlash ko'nikmasi",
    ],
    benefits: [
      "Raqobatbardosh oylik maosh va yillik bonus",
      "Bepul tushlik va zamonaviy ofis",
      "Kasbiy o'sish uchun o'quv kurslari",
      "Moslashuvchan ish grafigi",
    ],
  }),
  job({
    key: "backend",
    employer: "novda",
    title: "Backend dasturchi (Node.js)",
    category: "IT va dasturlash",
    location: "Toshkent",
    employmentType: "Masofadan",
    experienceLevel: "3–5 yil",
    salaryMin: 12,
    salaryMax: 20,
    daysAgo: 1.2,
    description:
      "Novda Tech mahsulotlari uchun ishonchli va tez backend xizmatlarini yaratadigan Backend dasturchi kerak. Siz API'lar, ma'lumotlar bazasi va server infratuzilmasi uchun javobgar bo'lasiz.\n\nIshning katta qismi masofadan bajariladi, jamoa bilan haftada bir marta ofisda uchrashamiz.",
    requirements: [
      "Node.js (Express yoki NestJS) bilan kamida 3 yillik tajriba",
      "PostgreSQL yoki MySQL bilan ishlash ko'nikmasi",
      "REST API dizayni va xavfsizlik asoslarini bilish",
      "Docker va CI/CD bilan tanish bo'lish",
      "Muammolarni mustaqil hal qila olish",
    ],
    benefits: [
      "To'liq masofadan ishlash imkoniyati",
      "Sog'liq sug'urtasi",
      "Yillik ta'til 24 ish kuni",
      "Texnika uchun kompensatsiya",
    ],
  }),
  job({
    key: "uiux",
    employer: "novda",
    title: "UI/UX dizayner",
    category: "Dizayn va kreativ",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 6,
    salaryMax: 10,
    daysAgo: 3.2,
    description:
      "Biz foydalanuvchilar uchun qulay va chiroyli interfeyslar yaratadigan UI/UX dizaynerni izlayapmiz. Siz g'oyani tadqiqotdan boshlab tayyor interaktiv prototipgacha olib borasiz.\n\nDizaynerlarimiz dasturchilar bilan bir jamoada ishlaydi va har bir qaror foydalanuvchi manfaatiga xizmat qiladi.",
    requirements: [
      "Figma'da professional darajada ishlash",
      "Foydalanuvchi tadqiqoti va interfeys dizayni tajribasi",
      "Portfolio'da kamida 3 ta tayyor loyiha",
      "Dizayn tizimlari (design system) bilan tanishlik",
      "Fikrni asoslab bera olish va jamoada ishlash",
    ],
    benefits: [
      "Zamonaviy texnika va litsenziyali dasturlar",
      "Bepul tushlik",
      "5 kunlik ish haftasi",
      "Konferensiya va kurslar uchun byudjet",
    ],
  }),
  job({
    key: "intern",
    employer: "novda",
    title: "Amaliyotchi dasturchi (Frontend)",
    category: "IT va dasturlash",
    location: "Toshkent",
    employmentType: "Amaliyot",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 2,
    salaryMax: 4,
    daysAgo: 5.1,
    description:
      "Dasturlashni endi o'rganayotgan yoshlar uchun 3 oylik haq to'lanadigan amaliyot dasturi e'lon qilinadi. Siz tajribali mentorlar bilan birga haqiqiy loyihalarda ishlaysiz.\n\nAmaliyot yakunida eng yaxshi natija ko'rsatgan ishtirokchilarga doimiy ish taklif qilinadi.",
    requirements: [
      "HTML, CSS va JavaScript asoslarini bilish",
      "React o'rganishga ishtiyoq va vaqt",
      "Haftasiga kamida 30 soat ajrata olish",
      "Mantiqiy fikrlash va mustaqil izlanish ko'nikmasi",
    ],
    benefits: [
      "Har oylik stipendiya",
      "Tajribali mentor biriktiriladi",
      "Haqiqiy loyihalarda ishtirok etish",
      "Sertifikat va doimiy ish taklifi imkoniyati",
    ],
  }),
  job({
    key: "smm",
    employer: "yashil",
    title: "SMM mutaxassisi",
    category: "Marketing va SMM",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 9,
    daysAgo: 12,
    status: "closed",
    description:
      "Yashil Makon agentligi mijozlarining ijtimoiy tarmoqlarini boshqaradigan SMM mutaxassisini izlaydi. Siz kontent-reja tuzasiz, reklamalarni sozlaymiz va natijalarni tahlil qilasiz.\n\nBu o'rin uchun arizalar qabul qilish yakunlandi. Yangi bo'sh o'rinlar uchun boshqa e'lonlarimizni kuzatib boring.",
    requirements: [
      "Ijtimoiy tarmoqlarni boshqarish bo'yicha kamida 1 yillik tajriba",
      "Instagram, Telegram va Facebook reklamalarini sozlash ko'nikmasi",
      "Savodli matn yoza olish",
      "Natijalarni tahlil qilish va hisobot tayyorlash",
    ],
    benefits: [
      "Doimiy oylik maosh va bonuslar",
      "Zamonaviy ofis va do'stona jamoa",
      "O'quv kurslari uchun kompensatsiya",
    ],
  }),
  job({
    key: "kontent",
    employer: "yashil",
    title: "Kontent-menejer",
    category: "Marketing va SMM",
    location: "Toshkent",
    employmentType: "Masofadan",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 3,
    salaryMax: 5,
    daysAgo: 0.2,
    description:
      "Yashil Makon jamoasiga ijtimoiy tarmoqlar uchun qiziqarli kontent tayyorlaydigan kontent-menejer kerak. Siz postlar, hikoyalar va qisqa videolar uchun g'oyalar taklif qilasiz.\n\nIsh masofadan, moslashuvchan grafik asosida bajariladi. Ishni endi boshlayotgan, lekin yozishni yaxshi ko'radigan nomzodlarga ham eshiklarimiz ochiq.",
    requirements: [
      "Savodli va qiziqarli matn yoza olish",
      "Ijtimoiy tarmoqlardan faol foydalanish",
      "Canva yoki shunga o'xshash dasturlarda oddiy dizayn tayyorlash",
      "Mas'uliyatlilik va belgilangan muddatga rioya qilish",
    ],
    benefits: [
      "Masofadan ishlash imkoniyati",
      "Moslashuvchan ish vaqti",
      "Tajribali murabbiydan bepul o'quv",
    ],
  }),
  job({
    key: "marketolog",
    employer: "yashil",
    title: "Marketolog-tahlilchi",
    category: "Marketing va SMM",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 6,
    salaryMax: 10,
    daysAgo: 6.2,
    description:
      "Mijozlarimizning reklama kampaniyalari samaradorligini tahlil qiladigan va o'sish strategiyalarini taklif qiladigan marketolog-tahlilchi kerak.\n\nSiz bozor tadqiqotlari olib borasiz, raqobatchilarni o'rganasiz va jamoa uchun aniq raqamlarga asoslangan tavsiyalar tayyorlaysiz.",
    requirements: [
      "Google Analytics va reklama kabinetlarida ishlash tajribasi",
      "Excel yoki Google Sheets'da ma'lumotlarni tahlil qila olish",
      "Marketing asoslarini bilish",
      "Hisobotlarni tushunarli qilib taqdim eta olish",
    ],
    benefits: [
      "Raqobatbardosh maosh",
      "Sog'liq sug'urtasi",
      "Kasbiy sertifikatlar uchun to'lov",
      "Do'stona va yosh jamoa",
    ],
  }),
  job({
    key: "grafik",
    employer: "yashil",
    title: "Grafik dizayner",
    category: "Dizayn va kreativ",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 8,
    daysAgo: 2.4,
    description:
      "Yashil Makon agentligi reklama bannerlari, ijtimoiy tarmoq postlari va brend materiallarini tayyorlaydigan grafik dizaynerni izlaydi.\n\nSiz kopirayter va SMM mutaxassislari bilan birga ishlab, g'oyalarni yorqin vizual ko'rinishga aylantirasiz.",
    requirements: [
      "Adobe Photoshop, Illustrator yoki Figma'da erkin ishlash",
      "Portfolio'da kamida 5 ta tayyor ish",
      "Tipografiya va ranglar bilan ishlash madaniyati",
      "Topshiriqlarni o'z vaqtida bajarish",
    ],
    benefits: [
      "Qulay ish grafigi",
      "Bepul tushlik",
      "Ijodiy erkinlik va do'stona jamoa",
    ],
  }),
  job({
    key: "yetkazish_menejer",
    employer: "tezyetkaz",
    title: "Yetkazib berish bo'limi menejeri",
    category: "Logistika va yetkazib berish",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "3–5 yil",
    salaryMin: 8,
    salaryMax: 12,
    daysAgo: 1.4,
    description:
      "TezYetkaz kompaniyasi yetkazib berish bo'limiga tajribali menejer izlaydi. Siz kuryerlar jamoasini boshqarasiz, buyurtmalarning o'z vaqtida yetkazilishini nazorat qilasiz va jarayonni yaxshilash bo'yicha takliflar berasiz.\n\nBu mas'uliyatli lavozim bo'lib, natijaga yo'naltirilgan va jamoada ishlashni yaxshi ko'radigan nomzodga mos keladi.",
    requirements: [
      "Logistika yoki yetkazib berish sohasida kamida 2 yillik tajriba",
      "Kamida 10 kishilik jamoani boshqarish ko'nikmasi",
      "Buyurtmalarni boshqarish tizimlari bilan ishlash",
      "Muammoli vaziyatlarni tez hal qila olish",
    ],
    benefits: [
      "Yillik bonus natijaga qarab",
      "Sog'liq sug'urtasi",
      "Korporativ aloqa vositasi",
      "Karyera o'sishi imkoniyati",
    ],
  }),
  job({
    key: "kuryer",
    employer: "tezyetkaz",
    title: "Kuryer (avtomobil bilan)",
    category: "Logistika va yetkazib berish",
    location: "Samarqand",
    employmentType: "Shartnoma",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 4,
    salaryMax: 7,
    daysAgo: 10,
    status: "closed",
    description:
      "Samarqand filialimiz uchun shaxsiy avtomobiliga ega kuryerlar izlayapmiz. Siz buyurtmalarni mijozlarga tez va xavfsiz yetkazib berasiz.\n\nHozirda bu yo'nalish bo'yicha barcha o'rinlar to'ldirilgan. Kelgusi e'lonlarni kuzatib boring.",
    requirements: [
      "Shaxsiy avtomobil va haydovchilik guvohnomasi",
      "Samarqand shahri ko'chalarini yaxshi bilish",
      "Xushmuomalalik va mas'uliyatlilik",
      "Smartfon va internetdan foydalana olish",
    ],
    benefits: [
      "Har kuni to'lov",
      "Yoqilg'i xarajatlari qoplanadi",
      "Moslashuvchan ish vaqti",
    ],
  }),
  job({
    key: "ombor",
    employer: "tezyetkaz",
    title: "Ombor mudiri",
    category: "Logistika va yetkazib berish",
    location: "Farg'ona",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 6,
    salaryMax: 9,
    daysAgo: 3.6,
    description:
      "Farg'ona filialimizdagi omborning ishini tashkil qiladigan ombor mudiri kerak. Siz tovarlarni qabul qilish, saqlash va hisobini yuritish uchun javobgar bo'lasiz.\n\nKompaniyamiz ombor jarayonlarini raqamlashtirishni davom ettirmoqda, shuning uchun kompyuterda ishlashni bilishingiz muhim.",
    requirements: [
      "Ombor hisobi bo'yicha kamida 1 yillik tajriba",
      "1C yoki shunga o'xshash dasturda ishlay olish",
      "Jamoa bilan ishlash va topshiriqlarni taqsimlash",
      "Mas'uliyatlilik va tartibni yaxshi ko'rish",
    ],
    benefits: [
      "Barqaror oylik maosh",
      "Bepul tushlik",
      "Ish kiyimi va himoya vositalari",
    ],
  }),
  job({
    key: "haydovchi",
    employer: "tezyetkaz",
    title: "Haydovchi-logist",
    category: "Logistika va yetkazib berish",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 8,
    daysAgo: 7.3,
    description:
      "Toshkent bo'ylab yuklarni manzillarga yetkazadigan haydovchi-logist kerak. Siz marshrutlarni rejalashtirasiz, yuklarni xavfsiz yetkazasiz va hujjatlarni rasmiylashtirasiz.\n\nKompaniya transport vositasini taqdim etadi.",
    requirements: [
      "C yoki BC toifadagi haydovchilik guvohnomasi",
      "Shahar bo'ylab yuk tashish tajribasi",
      "Avtomobilni ozoda va texnik jihatdan sog'lom saqlash",
      "Mas'uliyatlilik va punktuallik",
    ],
    benefits: [
      "Kompaniya avtomobili",
      "Yoqilg'i va texnik xizmat kompaniya hisobidan",
      "Qo'shimcha reyslar uchun bonus",
    ],
  }),
  job({
    key: "matematika",
    employer: "bilimnuri",
    title: "Matematika o'qituvchisi",
    category: "Ta'lim va repetitorlik",
    location: "Samarqand",
    employmentType: "Yarim stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 4,
    salaryMax: 8,
    daysAgo: 2.2,
    description:
      "Bilim Nuri o'quv markazi 5–11-sinf o'quvchilariga matematikadan dars beradigan o'qituvchi izlaydi. Siz darslarni qiziqarli va tushunarli tarzda olib borasiz, o'quvchilarning natijalarini kuzatasiz.\n\nDarslar haftada 3 kun, kechki payt bo'lib o'tadi.",
    requirements: [
      "Matematika yo'nalishida oliy yoki o'rta maxsus ma'lumot",
      "O'quvchilar bilan ishlash tajribasi",
      "Darsni qiziqarli va tushunarli tushuntira olish",
      "Milliy sertifikat yoki xalqaro sertifikatga ega bo'lish afzal",
    ],
    benefits: [
      "Dars soatiga yuqori to'lov",
      "Zamonaviy o'quv xonalari va materiallar",
      "O'quvchilar natijasi uchun bonus",
    ],
  }),
  job({
    key: "ingliz",
    employer: "bilimnuri",
    title: "Ingliz tili o'qituvchisi",
    category: "Ta'lim va repetitorlik",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 5,
    salaryMax: 9,
    daysAgo: 4.2,
    description:
      "Toshkent filialimizga ingliz tilidan dars beradigan ijodkor o'qituvchi kerak. Siz bolalar va o'smirlar bilan ishlaysiz, ularning gapirish ko'nikmalarini rivojlantirasiz.\n\nIshni endi boshlayotgan, lekin ingliz tilini yaxshi biladigan nomzodlar ham ariza topshirishi mumkin — biz o'qitish metodikasi bo'yicha o'qitamiz.",
    requirements: [
      "Ingliz tilini kamida B2 darajada bilish",
      "Bolalar va o'smirlar bilan ishlashni yoqtirish",
      "Darsga ijodiy va mas'uliyat bilan yondashish",
      "IELTS yoki CEFR sertifikati afzal",
    ],
    benefits: [
      "Ichki o'qitish dasturi",
      "Barqaror oylik maosh va bonuslar",
      "Do'stona va yosh jamoa",
    ],
  }),
  job({
    key: "administrator",
    employer: "bilimnuri",
    title: "O'quv markazi administratori",
    category: "Ma'muriyat va ofis",
    location: "Samarqand",
    employmentType: "To'liq stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 3,
    salaryMax: 5,
    daysAgo: 5.4,
    description:
      "Bilim Nuri o'quv markaziga ota-onalar va o'quvchilarni iliq kutib oladigan, guruhlar jadvalini yuritadigan administrator kerak.\n\nSiz markazning kundalik ishlarini tashkil qilasiz, to'lovlarni qabul qilasiz va o'qituvchilar bilan hamkorlikda ishlaysiz.",
    requirements: [
      "Kompyuterda (Excel, Google Sheets) ishlay olish",
      "Xushmuomalalik va savodli muloqot",
      "Tartiblilik va mas'uliyatlilik",
      "Ingliz tilini boshlang'ich darajada bilish afzal",
    ],
    benefits: [
      "Barqaror ish joyi",
      "Bepul o'quv kurslari",
      "Karyera o'sishi imkoniyati",
    ],
  }),
  job({
    key: "dasturlash_ustoz",
    employer: "bilimnuri",
    title: "Dasturlash o'qituvchisi (bolalar uchun)",
    category: "Ta'lim va repetitorlik",
    location: "Toshkent",
    employmentType: "Yarim stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 8,
    daysAgo: 6.4,
    description:
      "8–15 yoshli bolalarga Scratch va Python asoslarini o'rgatadigan o'qituvchi izlayapmiz. Darslar haftada 2 marta, o'yin va amaliy loyihalar asosida olib boriladi.\n\nSiz bolalarga kodlashni sevdirasiz va ularning birinchi ilovalarini yaratishga yordam berasiz.",
    requirements: [
      "Python yoki Scratch bo'yicha yetarli bilim",
      "Bolalar bilan muloqot qila olish",
      "Dars rejasini tuzish va amaliy topshiriqlar tayyorlash",
      "Sabr-toqat va ijodkorlik",
    ],
    benefits: [
      "Qulay dars grafigi",
      "Zamonaviy kompyuter sinfi",
      "Har chorakda natija bonusi",
    ],
  }),
  job({
    key: "hamshira",
    employer: "medcare",
    title: "Hamshira",
    category: "Tibbiyot va sog'liqni saqlash",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 4,
    salaryMax: 6,
    daysAgo: 1.6,
    description:
      "MedCare klinikasi tajribali hamshirani izlaydi. Siz shifokorlarga qabul jarayonida yordam berasiz, muolajalarni bajarasiz va bemorlarga g'amxo'rlik ko'rsatasiz.\n\nKlinikamiz zamonaviy uskunalar bilan jihozlangan, jamoa do'stona va o'zaro yordamga asoslangan.",
    requirements: [
      "Hamshiralik ishi bo'yicha o'rta maxsus ma'lumot",
      "Kamida 1 yillik ish tajribasi",
      "Bemorlar bilan xushmuomala muloqot",
      "Inyeksiya va muolajalar bo'yicha amaliy ko'nikma",
    ],
    benefits: [
      "Raqobatbardosh maosh va ustamalar",
      "Sog'liq sug'urtasi",
      "Bepul tushlik",
      "Malaka oshirish kurslari",
    ],
  }),
  job({
    key: "qabulxona",
    employer: "medcare",
    title: "Qabulxona administratori",
    category: "Tibbiyot va sog'liqni saqlash",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 3,
    salaryMax: 5,
    daysAgo: 8.2,
    description:
      "Klinika qabulxonasida bemorlarni kutib oladigan, qabulga yozadigan va telefon qo'ng'iroqlariga javob beradigan administrator kerak.\n\nBu ish uchun tibbiy ma'lumot shart emas — eng muhimi xushmuomalalik va kompyuterda ishlay olish.",
    requirements: [
      "Xushmuomalalik va savodli nutq",
      "Kompyuter dasturlarida ishlay olish",
      "Telefon orqali muloqot ko'nikmasi",
      "Ko'p vazifali ishlarni tartib bilan bajarish",
    ],
    benefits: [
      "Barqaror oylik maosh",
      "Tibbiy xizmatlarda chegirma",
      "Sog'liq sug'urtasi",
    ],
  }),
  job({
    key: "stomatolog",
    employer: "medcare",
    title: "Stomatolog",
    category: "Tibbiyot va sog'liqni saqlash",
    location: "Samarqand",
    employmentType: "To'liq stavka",
    experienceLevel: "3–5 yil",
    salaryMin: 12,
    salaryMax: 25,
    daysAgo: 3.8,
    description:
      "Samarqand filialimiz uchun tajribali stomatolog izlayapmiz. Siz bemorlarni qabul qilasiz, diagnostika va davolash ishlarini olib borasiz.\n\nKlinikamiz zamonaviy stomatologiya uskunalari bilan ta'minlangan, bemorlar oqimi barqaror.",
    requirements: [
      "Stomatologiya bo'yicha oliy ma'lumot va sertifikat",
      "Kamida 3 yillik klinik tajriba",
      "Terapevtik stomatologiya bo'yicha mustahkam ko'nikma",
      "Bemor bilan ishonchli muloqot qila olish",
    ],
    benefits: [
      "Yuqori daromad (foiz tizimi)",
      "Zamonaviy uskunalar va yordamchi xodimlar",
      "Malaka oshirish uchun to'lov",
    ],
  }),
  job({
    key: "buxgalter",
    employer: "hisobpro",
    title: "Buxgalter",
    category: "Moliya va buxgalteriya",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 6,
    salaryMax: 10,
    daysAgo: 2.6,
    description:
      "HisobPro kompaniyasi kichik va o'rta biznes mijozlariga xizmat ko'rsatadigan buxgalter izlaydi. Siz soliq hisobotlarini tayyorlaysiz, bank hujjatlari va shartnomalarni yuritasiz.\n\nBizda har bir xodim bir nechta mijoz bilan ishlaydi, shuning uchun tashkilotchilik va aniqlik muhim.",
    requirements: [
      "Buxgalteriya hisobi bo'yicha kamida 1 yillik tajriba",
      "Soliq qonunchiligining asoslarini bilish",
      "1C va Excel dasturlarida ishlay olish",
      "Diqqatlilik va hujjatlar bilan aniq ishlash",
    ],
    benefits: [
      "Raqobatbardosh oylik maosh",
      "Soliq hisobotlari bo'yicha bepul o'quv",
      "Moslashuvchan ish grafigi",
    ],
  }),
  job({
    key: "moliyachi",
    employer: "hisobpro",
    title: "Moliyaviy tahlilchi",
    category: "Moliya va buxgalteriya",
    location: "Toshkent",
    employmentType: "Masofadan",
    experienceLevel: "3–5 yil",
    salaryMin: 12,
    salaryMax: 18,
    daysAgo: 5.6,
    description:
      "Mijozlarimizning moliyaviy holatini tahlil qiladigan, biznes-rejalar va byudjetlarni tuzadigan moliyaviy tahlilchi kerak. Ish asosan masofadan bajariladi.\n\nSiz rahbariyatga investitsiya qarorlari bo'yicha tavsiyalar berasiz va moliyaviy modellarni tayyorlaysiz.",
    requirements: [
      "Moliya yoki iqtisodiyot bo'yicha oliy ma'lumot",
      "Kamida 3 yillik moliyaviy tahlil tajribasi",
      "Excel'da ilg'or darajada ishlash",
      "Moliyaviy hisobotlarni o'qiy olish (UFRS afzal)",
    ],
    benefits: [
      "Masofadan ishlash",
      "Yillik bonus",
      "Sertifikatlar uchun to'lov",
    ],
  }),
  job({
    key: "brand",
    employer: "hunar",
    title: "Brend-dizayner",
    category: "Dizayn va kreativ",
    location: "Toshkent",
    employmentType: "Shartnoma",
    experienceLevel: "1–3 yil",
    salaryMin: 6,
    salaryMax: 11,
    daysAgo: 4.6,
    description:
      "Hunar Studio mijozlar uchun logotiplar, brend uslublari va qo'llanmalar yaratadigan brend-dizaynerni izlaydi. Siz har bir loyihada brendning xarakterini his qilib, o'ziga xos vizual yechim taklif qilasiz.\n\nIsh loyihaviy asosda, masofadan bajariladi. Har bir loyiha uchun alohida to'lov belgilanadi.",
    requirements: [
      "Logotip va brending bo'yicha portfolioda kuchli ishlar",
      "Figma, Illustrator va Photoshop'da erkin ishlash",
      "Mijoz bilan muloqot qila olish va fikrni yetkaza olish",
      "Topshiriqni kelishilgan muddatda yakunlash",
    ],
    benefits: [
      "Loyihaviy ish — erkin grafik",
      "Qiziqarli brendlar bilan ishlash",
      "Doimiy hamkorlik istiqboli",
    ],
  }),
  job({
    key: "video",
    employer: "hunar",
    title: "Video-montajchi",
    category: "Dizayn va kreativ",
    location: "Toshkent",
    employmentType: "Yarim stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 4,
    salaryMax: 7,
    daysAgo: 9.2,
    description:
      "Ijtimoiy tarmoqlar uchun qisqa roliklar va reklama videolarini montaj qiladigan video-montajchi kerak. Siz videolarni dinamik, zamonaviy va tomoshabinni ushlab turadigan tarzda tayyorlaysiz.\n\nIsh ofisda, haftada 4 kun (yarim stavka) bajariladi. Tajriba shart emas — muhimi o'rganishga ishtiyoq.",
    requirements: [
      "CapCut, Premiere Pro yoki DaVinci Resolve bilan ishlay olish",
      "Videoning ritmi va ovozini his qila olish",
      "Oddiy animatsiya va matn qo'shish ko'nikmasi",
      "Ijodkorlik va yangi g'oyalar",
    ],
    benefits: [
      "Yarim stavka — qulay grafik",
      "Zamonaviy ish stansiyalari",
      "Tajribali montajchidan o'rganish imkoniyati",
    ],
  }),
  job({
    key: "oshpaz",
    employer: "oltinnon",
    title: "Oshpaz",
    category: "Xizmat ko'rsatish va restoran",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 8,
    daysAgo: 6.6,
    description:
      "Oltin Non restorani milliy va yevropa taomlarini tayyorlaydigan tajribali oshpaz izlaydi. Siz oshxonada buyurtmalarni sifatli va o'z vaqtida tayyorlaysiz, mahsulot sifatini nazorat qilasiz.\n\nRestoranimizda gigiyena qoidalariga qat'iy rioya qilinadi, oshxona zamonaviy uskunalar bilan jihozlangan.",
    requirements: [
      "Oshpazlik bo'yicha kamida 1 yillik tajriba",
      "Milliy taomlar va yevropa oshxonasi retseptlarini bilish",
      "Sanitariya va gigiyena qoidalariga rioya qilish",
      "Tez va sifatli ishlash",
    ],
    benefits: [
      "Bepul tushlik va kechki ovqat",
      "Barqaror oylik maosh",
      "Ish kiyimi va maxsus poyabzal",
    ],
  }),
  job({
    key: "ofitsiant",
    employer: "oltinnon",
    title: "Ofitsiant",
    category: "Xizmat ko'rsatish va restoran",
    location: "Toshkent",
    employmentType: "Yarim stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 3,
    salaryMax: 5,
    daysAgo: 2.8,
    description:
      "Oltin Non restoraniga mijozlarni iliq kutib oladigan, buyurtmalarni qabul qiladigan va xizmat ko'rsatadigan ofitsiantlar kerak. Tajriba shart emas — biz hamma narsani o'rgatamiz.\n\nIsh smenalarga bo'linadi, tushlik va kechki smenalarda ishlaysiz.",
    requirements: [
      "Xushmuomalalik va ozoda ko'rinish",
      "Savodli muloqot va mijozga e'tibor",
      "Smena grafigiga moslasha olish",
      "Restoranda ishlash tajribasi afzal, lekin shart emas",
    ],
    benefits: [
      "Kundalik choychaqa va bonuslar",
      "Bepul ovqatlanish",
      "O'qitish va rivojlanish imkoniyati",
    ],
  }),
  job({
    key: "energetik",
    employer: "yorqin",
    title: "Inzhener-energetik",
    category: "Muhandislik va ishlab chiqarish",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "3–5 yil",
    salaryMin: 9,
    salaryMax: 14,
    daysAgo: 3.4,
    description:
      "Yorqin Energiya quyosh elektr stansiyalari loyihalarini hisob-kitob qiladigan va nazorat qiladigan inzhener-energetik izlaydi. Siz loyiha hujjatlarini tayyorlaysiz, o'rnatish ishlarini nazorat qilasiz.\n\nKompaniyamiz tez o'smoqda, shuning uchun mustaqil qaror qabul qila oladigan mutaxassislarga ehtiyoj katta.",
    requirements: [
      "Energetika yoki elektrotexnika bo'yicha oliy ma'lumot",
      "Quyosh panellari yoki elektr tarmoqlari bilan kamida 3 yillik tajriba",
      "AutoCAD yoki shunga o'xshash dasturlarda loyiha chiza olish",
      "Normativ hujjatlarni bilish",
    ],
    benefits: [
      "Raqobatbardosh maosh va loyiha bonuslari",
      "Sog'liq sug'urtasi",
      "Xizmat avtomobili",
      "Malaka oshirish uchun xalqaro kurslar",
    ],
  }),
  job({
    key: "elektrik",
    employer: "yorqin",
    title: "Elektr montyori",
    category: "Muhandislik va ishlab chiqarish",
    location: "Buxoro",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 8,
    daysAgo: 7.6,
    description:
      "Buxoro viloyatidagi quyosh stansiyalari qurilishida ishlaydigan elektr montyorlari kerak. Siz panellarni o'rnatish, kabel yotqizish va ulash ishlarini bajarasiz.\n\nIsh obyektlarda olib boriladi, transport va yotoqxona kompaniya tomonidan ta'minlanadi.",
    requirements: [
      "Elektr montaj ishlari bo'yicha kamida 1 yillik tajriba",
      "Xavfsizlik texnikasi qoidalarini bilish",
      "Balandlikda va jamoada ishlash ko'nikmasi",
      "Sohaga oid texnik pasport yoki guvohnoma afzal",
    ],
    benefits: [
      "Yotoqxona va transport kompaniya hisobidan",
      "Kunlik ustama",
      "Ish kiyimi va himoya vositalari",
    ],
  }),
  job({
    key: "sotuv_menejer",
    employer: "smartsavdo",
    title: "Sotuv menejeri",
    category: "Sotuv va mijozlar bilan ishlash",
    location: "Toshkent",
    employmentType: "To'liq stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 5,
    salaryMax: 12,
    daysAgo: 1.8,
    description:
      "Smart Savdo savdo tarmog'iga mijozlar bilan ishlaydigan va uy texnikasi sotish bilan shug'ullanadigan sotuv menejerlarini izlaydi. Siz mijozlarga mos mahsulotni tanlashda yordam berasiz va savdo rejasini bajarasiz.\n\nTajriba shart emas — kompaniya har bir yangi xodim uchun o'quv dasturini tashkil qiladi.",
    requirements: [
      "Savodli muloqot va mijozga xushmuomala munosabat",
      "Natijaga erishishga intilish",
      "Mahsulot haqida ma'lumot o'rganishga tayyorlik",
      "Kompyuterda (CRM tizimida) ishlay olish",
    ],
    benefits: [
      "Oylik maosh + savdo foizi",
      "Xodimlar uchun mahsulotlarga chegirma",
      "O'quv dasturi va karyera o'sishi",
    ],
  }),
  job({
    key: "callmarkaz",
    employer: "smartsavdo",
    title: "Call-markaz operatori",
    category: "Sotuv va mijozlar bilan ishlash",
    location: "Toshkent",
    employmentType: "Yarim stavka",
    experienceLevel: "Tajriba talab qilinmaydi",
    salaryMin: 3,
    salaryMax: 5,
    daysAgo: 4.8,
    description:
      "Buyurtmalarni qabul qiladigan va mijozlarga ma'lumot beradigan call-markaz operatorlari kerak. Siz telefon orqali muloqot qilasiz, buyurtmalarni tizimga kiritasiz.\n\nIsh yarim stavka, smenalar bo'yicha tashkil etiladi. Ofisda ishlash uchun qulay sharoitlar yaratilgan.",
    requirements: [
      "Savodli va tushunarli nutq",
      "Telefon orqali muloqotdan qo'rqmaslik",
      "Kompyuterda tez yozish ko'nikmasi",
      "Mas'uliyatlilik va sabr-toqat",
    ],
    benefits: [
      "Sotuvlar uchun bonus",
      "Qulay smena grafigi",
      "Bepul tushlik",
    ],
  }),
  job({
    key: "savdo_vakili",
    employer: "smartsavdo",
    title: "Hududiy savdo vakili",
    category: "Sotuv va mijozlar bilan ishlash",
    location: "Andijon",
    employmentType: "To'liq stavka",
    experienceLevel: "1–3 yil",
    salaryMin: 6,
    salaryMax: 11,
    daysAgo: 8.6,
    description:
      "Andijon viloyatida do'konlar bilan ishlaydigan hududiy savdo vakili kerak. Siz mijozlar bilan uchrashasiz, buyurtmalarni qabul qilasiz va mahsulot taqdimotini o'tkazasiz.\n\nKompaniya avtomobil va yoqilg'i xarajatlarini qoplaydi.",
    requirements: [
      "Savdo sohasida kamida 1 yillik tajriba",
      "Andijon viloyati bo'ylab harakatlana olish",
      "Muzokara olib borish va ishonch uyg'ota olish",
      "Hisobotlarni o'z vaqtida topshirish",
    ],
    benefits: [
      "Oylik maosh + savdo foizi",
      "Kompaniya avtomobili va yoqilg'i",
      "Hududiy ustama",
    ],
  }),
  job({
    key: "tarjimon",
    employer: "bilimnuri",
    title: "Tarjimon (ingliz–o'zbek)",
    category: "Boshqa",
    location: "Toshkent",
    employmentType: "Masofadan",
    experienceLevel: "1–3 yil",
    salaryMin: 5,
    salaryMax: 9,
    daysAgo: 5.8,
    description:
      "Bilim Nuri o'quv markazi o'quv materiallarini ingliz tilidan o'zbek tiliga tarjima qiladigan tarjimon izlaydi. Siz darsliklar, taqdimotlar va metodik qo'llanmalarni tarjima qilasiz.\n\nIsh masofadan bajariladi, haftalik hajm oldindan kelishiladi.",
    requirements: [
      "Ingliz va o'zbek tillarini mukammal bilish",
      "Tarjima bo'yicha kamida 1 yillik tajriba",
      "Ta'lim yoki IT sohasidagi atamalarni bilish afzal",
      "Muddatga rioya qilish",
    ],
    benefits: [
      "Masofadan ishlash",
      "Moslashuvchan bandlik",
      "Doimiy loyihalar bilan ta'minlash",
    ],
  }),
];

const APPLICATIONS = [
  {
    job: "frontend",
    seeker: "aziz",
    status: "reviewed",
    daysAgo: 0.05,
    coverLetter:
      "Assalomu alaykum! Men React va JavaScript bilan 2 yildan ortiq ishlayman. Bir nechta veb-ilovalarni noldan ishga tushirganman, sizning jamoangizda ham o'z hissamni qo'shishni juda xohlayman. Portfolio va test topshirig'ini yuborishga tayyorman.",
  },
  {
    job: "kontent",
    seeker: "aziz",
    status: "new",
    daysAgo: 0.15,
    coverLetter:
      "Salom! Dasturlash bilan bir qatorda matn yozishni ham yaxshi ko'raman. Ijtimoiy tarmoqlarda faolman va texnologiyalar haqida oddiy tilda qiziqarli postlar yoza olaman. Moslashuvchan grafikda ishlashga tayyorman.",
  },
  {
    job: "dasturlash_ustoz",
    seeker: "aziz",
    status: "accepted",
    daysAgo: 3.2,
    coverLetter:
      "Assalomu alaykum! Bolalarga dasturlashni o'rgatish tajribam bor: bir yil davomida to'garakda Scratch va JavaScript asoslaridan dars berganman. O'quvchilarga kodlashni o'yin va kichik loyihalar orqali sevdirishni yaxshi ko'raman.",
  },
  {
    job: "smm",
    seeker: "madina",
    status: "reviewed",
    daysAgo: 11,
    coverLetter:
      "Assalomu alaykum! SMM bo'yicha 2 yillik tajribam bor: turli brendlar uchun kontent-reja tuzganman va Instagram hamda Telegram sahifalarini boshqarganman. Yashil Makon jamoasida ijodiy loyihalarda ishlashni xohlayman.",
  },
  {
    job: "kontent",
    seeker: "madina",
    status: "new",
    daysAgo: 0.12,
    coverLetter:
      "Salom! Kontent yaratish mening sevimli ishim. Har kuni ijtimoiy tarmoqlarda faolman, qiziqarli g'oyalar va savodli matnlar taklif qila olaman. Masofadan ishlash menga juda mos.",
  },
  {
    job: "marketolog",
    seeker: "madina",
    status: "reviewed",
    daysAgo: 4.5,
    coverLetter:
      "Assalomu alaykum! Reklama kampaniyalari natijalarini tahlil qilish va hisobot tayyorlash bo'yicha tajribam bor. Google Analytics hamda reklama kabinetlarida ishlaganman, ma'lumotlar asosida qaror qabul qilishni yaxshi ko'raman.",
  },
  {
    job: "buxgalter",
    seeker: "temur",
    status: "accepted",
    daysAgo: 1.1,
    coverLetter:
      "Assalomu alaykum! Buxgalteriya sohasida 4 yillik tajribam bor, bir vaqtning o'zida bir nechta kichik biznes hisobini yuritganman. 1C va Excel dasturlarida erkin ishlayman, soliq hisobotlarini o'z vaqtida topshiraman.",
  },
  {
    job: "moliyachi",
    seeker: "temur",
    status: "new",
    daysAgo: 2.2,
    coverLetter:
      "Xayrli kun! Moliyaviy tahlil va biznes-rejalar tuzish bo'yicha tajribam bor. Moliyaviy modellarni Excel'da tayyorlayman, investitsiya loyihalarini baholashda yordam bera olaman. Masofadan ishlashga tayyorman.",
  },
  {
    job: "uiux",
    seeker: "dilnoza",
    status: "new",
    daysAgo: 1.3,
    coverLetter:
      "Assalomu alaykum! UI/UX dizayn bo'yicha 2 yillik tajribam va yetarlicha portfolio'm bor. Figma'da interaktiv prototiplar yarataman, foydalanuvchi yo'lini o'ylab ishlayman. Novda Tech mahsulotlari menga juda yoqadi.",
  },
  {
    job: "brand",
    seeker: "dilnoza",
    status: "reviewed",
    daysAgo: 2.4,
    coverLetter:
      "Salom! Brending va logotip yaratish mening asosiy yo'nalishim. Kichik bizneslar va shaxsiy brendlar uchun 10 dan ortiq brend uslubini ishlab chiqqanman. Loyihaviy ishlash menga juda mos.",
  },
  {
    job: "video",
    seeker: "dilnoza",
    status: "rejected",
    daysAgo: 5.5,
    coverLetter:
      "Xayrli kun! Video-montajga qiziqaman, CapCut va Premiere Pro'da ishlayman. Ijtimoiy tarmoqlar uchun qisqa roliklar tayyorlaganman. O'rganishga va rivojlanishga tayyorman.",
  },
];

const SAVED = [
  { seeker: "aziz", job: "backend", daysAgo: 2.5 },
  { seeker: "aziz", job: "uiux", daysAgo: 1.2 },
  { seeker: "madina", job: "grafik", daysAgo: 3.1 },
  { seeker: "dilnoza", job: "uiux", daysAgo: 2.8 },
  { seeker: "dilnoza", job: "brand", daysAgo: 4.2 },
  { seeker: "temur", job: "moliyachi", daysAgo: 5.1 },
];

export function seedDatabase(db, { force = false } = {}) {
  const existing = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  if (existing.count > 0 && !force) return false;

  const now = new Date().toISOString();
  const demoHash = hashPassword(DEMO_PASSWORD);

  db.exec("BEGIN");
  try {
    if (force) {
      db.exec("DELETE FROM saved_jobs; DELETE FROM applications; DELETE FROM jobs; DELETE FROM users;");
      db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users','jobs','applications')");
    }

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone, location, bio, skills,
        company_name, company_website, company_size, company_description, token_version, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    `);

    const userIds = {};
    for (const u of SEEKERS) {
      const result = insertUser.run(
        u.name, u.email, demoHash, "seeker", u.phone, u.location, u.bio, u.skills,
        "", "", "", "", ago(u.createdAt)
      );
      userIds[u.key] = Number(result.lastInsertRowid);
    }
    for (const e of EMPLOYERS) {
      const result = insertUser.run(
        e.name, e.email, demoHash, "employer", e.phone, e.location, "", "",
        e.companyName, e.companyWebsite, e.companySize, e.companyDescription, ago(e.createdAt)
      );
      userIds[e.key] = Number(result.lastInsertRowid);
    }

    const insertJob = db.prepare(`
      INSERT INTO jobs (employer_id, title, category, location, employment_type, experience_level,
        salary_min, salary_max, description, requirements, benefits, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const jobIds = {};
    for (const j of JOBS) {
      const createdAt = ago(j.daysAgo);
      const result = insertJob.run(
        userIds[j.employer],
        j.title,
        j.category,
        j.location,
        j.employmentType,
        j.experienceLevel,
        Math.round(j.salaryMin * 1_000_000),
        Math.round(j.salaryMax * 1_000_000),
        j.description,
        j.requirements,
        j.benefits,
        j.status,
        createdAt,
        createdAt
      );
      jobIds[j.key] = Number(result.lastInsertRowid);
    }

    const insertApplication = db.prepare(`
      INSERT INTO applications (job_id, seeker_id, cover_letter, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const a of APPLICATIONS) {
      const createdAt = ago(a.daysAgo);
      insertApplication.run(
        jobIds[a.job], userIds[a.seeker], a.coverLetter, a.status, createdAt, createdAt
      );
    }

    const insertSaved = db.prepare(
      "INSERT OR IGNORE INTO saved_jobs (user_id, job_id, created_at) VALUES (?, ?, ?)"
    );
    for (const s of SAVED) {
      insertSaved.run(userIds[s.seeker], jobIds[s.job], ago(s.daysAgo));
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return true;
}
