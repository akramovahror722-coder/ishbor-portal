import express from "express";
import {
  APPLICATION_STATUS_LABELS,
  CATEGORIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  LOCATIONS,
  SALARY_LIMITS,
} from "../../../shared/constants.js";
import { all, get, run } from "../db.js";
import { requireRole } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import {
  ApiError,
  asyncHandler,
  badRequest,
  firstError,
  forbidden,
  notFound,
} from "../utils/http.js";
import { mapJob } from "../utils/mappers.js";
import {
  asString,
  cleanMultiline,
  cleanText,
  escapeLike,
  parseOptionalInteger,
  parsePositiveInt,
} from "../utils/validators.js";

export const jobsRouter = express.Router();

const JOB_SELECT = `
  SELECT j.*, u.company_name, u.company_website, u.company_size, u.company_description
  FROM jobs j
  JOIN users u ON u.id = j.employer_id
`;

const writeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 120,
  keyPrefix: "jobs-write",
  message: "Juda ko'p amal bajarildi. Iltimos, birozdan so'ng qayta urinib ko'ring.",
});

function getJobWithCompany(id) {
  const row = get(`${JOB_SELECT} WHERE j.id = ?`, [id]);
  return row ? mapJob(row) : null;
}

function getOwnedJobOrFail(jobId, user) {
  const row = get("SELECT * FROM jobs WHERE id = ?", [jobId]);
  if (!row) throw notFound("Ish e'loni topilmadi.");
  if (Number(row.employer_id) !== Number(user.id)) {
    throw forbidden("Bu e'lon sizga tegishli emas.");
  }
  return row;
}

function validateJobInput(body) {
  const fields = {};

  const title = cleanText(asString(body.title)).replace(/\s+/g, " ");
  if (title.length < 5 || title.length > 100) {
    fields.title = "Lavozim nomi 5 tadan 100 tagacha belgidan iborat bo'lishi kerak.";
  }

  const category = asString(body.category).trim();
  if (!CATEGORIES.includes(category)) {
    fields.category = "Yo'nalishni ro'yxatdan tanlang.";
  }

  const location = asString(body.location).trim();
  if (!LOCATIONS.includes(location)) {
    fields.location = "Hududni ro'yxatdan tanlang.";
  }

  const employmentType = asString(body.employmentType).trim();
  if (!EMPLOYMENT_TYPES.includes(employmentType)) {
    fields.employmentType = "Bandlik turini ro'yxatdan tanlang.";
  }

  const experienceLevel = asString(body.experienceLevel).trim();
  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) {
    fields.experienceLevel = "Tajriba darajasini ro'yxatdan tanlang.";
  }

  const salaryMin = parseOptionalInteger(body.salaryMin, { min: SALARY_LIMITS.MIN, max: SALARY_LIMITS.MAX });
  const salaryMax = parseOptionalInteger(body.salaryMax, { min: SALARY_LIMITS.MIN, max: SALARY_LIMITS.MAX });
  if (Number.isNaN(salaryMin)) {
    fields.salaryMin = "Eng kam maosh noto'g'ri kiritilgan.";
  }
  if (Number.isNaN(salaryMax)) {
    fields.salaryMax = "Eng yuqori maosh noto'g'ri kiritilgan.";
  }
  if (
    !Number.isNaN(salaryMin) &&
    !Number.isNaN(salaryMax) &&
    salaryMin !== null &&
    salaryMax !== null &&
    salaryMin > salaryMax
  ) {
    fields.salaryMax = "Eng yuqori maosh eng kam maoshdan kichik bo'lishi mumkin emas.";
  }

  const description = cleanMultiline(body.description);
  if (description.length < 30 || description.length > 5000) {
    fields.description = "Ish tavsifi kamida 30 ta, ko'pi bilan 5000 ta belgidan iborat bo'lishi kerak.";
  }

  const requirements = cleanMultiline(body.requirements);
  if (requirements.length > 3000) {
    fields.requirements = "Talablar 3000 ta belgidan oshmasligi kerak.";
  }

  const benefits = cleanMultiline(body.benefits);
  if (benefits.length > 3000) {
    fields.benefits = "Imtiyozlar 3000 ta belgidan oshmasligi kerak.";
  }

  if (Object.keys(fields).length > 0) {
    throw badRequest(firstError(fields), fields);
  }

  return {
    title,
    category,
    location,
    employmentType,
    experienceLevel,
    salaryMin,
    salaryMax,
    description,
    requirements,
    benefits,
  };
}

// ---------------------------------------------------------------------------
// E'lonlar ro'yxati (qidiruv, filtrlar, saralash, sahifalash)
// ---------------------------------------------------------------------------
jobsRouter.get("/", (req, res) => {
  const q = req.query || {};
  const search = asString(q.search).trim().slice(0, 80);
  const category = CATEGORIES.includes(asString(q.category)) ? asString(q.category) : "";
  const location = LOCATIONS.includes(asString(q.location)) ? asString(q.location) : "";
  const type = EMPLOYMENT_TYPES.includes(asString(q.type)) ? asString(q.type) : "";
  const experience = EXPERIENCE_LEVELS.includes(asString(q.experience)) ? asString(q.experience) : "";
  const minSalary = parsePositiveInt(q.minSalary, null, { min: 0, max: SALARY_LIMITS.MAX });
  const sort = ["newest", "salary_desc", "salary_asc"].includes(asString(q.sort))
    ? asString(q.sort)
    : "newest";
  const limit = Math.min(24, Math.max(1, parsePositiveInt(q.limit, 6, { min: 1, max: 1000 })));
  let page = Math.max(1, parsePositiveInt(q.page, 1, { min: 1, max: 100000 }));

  const where = ["j.status = 'active'"];
  const params = [];

  if (search) {
    const like = `%${escapeLike(search)}%`;
    where.push(
      "(j.title LIKE ? ESCAPE '\\' OR u.company_name LIKE ? ESCAPE '\\' OR j.description LIKE ? ESCAPE '\\')"
    );
    params.push(like, like, like);
  }
  if (category) {
    where.push("j.category = ?");
    params.push(category);
  }
  if (location) {
    where.push("j.location = ?");
    params.push(location);
  }
  if (type) {
    where.push("j.employment_type = ?");
    params.push(type);
  }
  if (experience) {
    where.push("j.experience_level = ?");
    params.push(experience);
  }
  if (minSalary !== null && minSalary > 0) {
    where.push("COALESCE(j.salary_max, j.salary_min, 0) >= ?");
    params.push(minSalary);
  }

  const whereSql = `WHERE ${where.join(" AND ")}`;

  const totalRow = get(
    `SELECT COUNT(*) AS total FROM jobs j JOIN users u ON u.id = j.employer_id ${whereSql}`,
    params
  );
  const total = Number(totalRow.total);
  const pages = Math.max(1, Math.ceil(total / limit));
  if (page > pages) page = pages;
  const offset = (page - 1) * limit;

  let orderBy = "j.created_at DESC, j.id DESC";
  if (sort === "salary_desc") {
    orderBy = "COALESCE(j.salary_max, j.salary_min, 0) DESC, j.created_at DESC, j.id DESC";
  } else if (sort === "salary_asc") {
    orderBy = "(j.salary_min IS NULL), COALESCE(j.salary_min, j.salary_max, 0) ASC, j.created_at DESC, j.id DESC";
  }

  const rows = all(`${JOB_SELECT} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [
    ...params,
    limit,
    offset,
  ]);

  res.json({
    items: rows.map(mapJob),
    total,
    page,
    pages,
    limit,
  });
});

// ---------------------------------------------------------------------------
// Bitta e'lon tafsiloti
// ---------------------------------------------------------------------------
jobsRouter.get("/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null, { min: 1, max: Number.MAX_SAFE_INTEGER });
    if (!id) throw notFound("Ish e'loni topilmadi.");

    const row = get(
      `SELECT j.*, u.company_name, u.company_website, u.company_size, u.company_description,
              u.location AS employer_location, u.name AS employer_name
       FROM jobs j
       JOIN users u ON u.id = j.employer_id
       WHERE j.id = ?`,
      [id]
    );
    if (!row) throw notFound("Ish e'loni topilmadi.");

    let isSaved = false;
    let application = null;
    if (req.user?.role === "seeker") {
      isSaved = Boolean(
        get("SELECT 1 AS ok FROM saved_jobs WHERE user_id = ? AND job_id = ?", [req.user.id, id])
      );
      const appRow = get(
        "SELECT id, status, created_at, updated_at FROM applications WHERE job_id = ? AND seeker_id = ?",
        [id, req.user.id]
      );
      if (appRow) {
        application = {
          id: appRow.id,
          status: appRow.status,
          statusLabel: APPLICATION_STATUS_LABELS[appRow.status] || appRow.status,
          createdAt: appRow.created_at,
          updatedAt: appRow.updated_at,
        };
      }
    }

    let similarRows = all(
      `${JOB_SELECT} WHERE j.status = 'active' AND j.category = ? AND j.id != ? ORDER BY j.created_at DESC LIMIT 3`,
      [row.category, id]
    );
    if (similarRows.length < 3) {
      const excludeIds = [id, ...similarRows.map((r) => r.id)];
      const placeholders = excludeIds.map(() => "?").join(", ");
      const extra = all(
        `${JOB_SELECT} WHERE j.status = 'active' AND j.id NOT IN (${placeholders})
         ORDER BY j.created_at DESC LIMIT ?`,
        [...excludeIds, 3 - similarRows.length]
      );
      similarRows = [...similarRows, ...extra];
    }

    res.json({
      job: mapJob(row),
      employer: {
        id: row.employer_id,
        name: row.employer_name,
        companyName: row.company_name || "",
        companyWebsite: row.company_website || "",
        companySize: row.company_size || "",
        companyDescription: row.company_description || "",
        location: row.employer_location || "",
      },
      isSaved,
      application,
      isOwner: Boolean(req.user && Number(req.user.id) === Number(row.employer_id)),
      similar: similarRows.map(mapJob),
    });
  } catch (error) {
    next(error);
  }
});

// ---------------------------------------------------------------------------
// E'lon yaratish (faqat ish beruvchi)
// ---------------------------------------------------------------------------
jobsRouter.post(
  "/",
  requireRole("employer"),
  writeLimiter,
  asyncHandler(async (req, res) => {
    if (!req.user.companyName) {
      const message = "E'lon joylashdan oldin profilingizda kompaniya nomini to'ldiring.";
      throw badRequest(message, { companyName: message });
    }

    const data = validateJobInput(req.body || {});
    const now = new Date().toISOString();

    const result = run(
      `INSERT INTO jobs (employer_id, title, category, location, employment_type, experience_level,
         salary_min, salary_max, description, requirements, benefits, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [
        req.user.id,
        data.title,
        data.category,
        data.location,
        data.employmentType,
        data.experienceLevel,
        data.salaryMin,
        data.salaryMax,
        data.description,
        data.requirements,
        data.benefits,
        now,
        now,
      ]
    );

    const job = getJobWithCompany(Number(result.lastInsertRowid));
    res.status(201).json({ job, message: "Ish e'loni muvaffaqiyatli joylashtirildi." });
  })
);

// ---------------------------------------------------------------------------
// E'lonni tahrirlash (egasi)
// ---------------------------------------------------------------------------
jobsRouter.put(
  "/:id",
  requireRole("employer"),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ish e'loni topilmadi.");
    getOwnedJobOrFail(id, req.user);

    const data = validateJobInput(req.body || {});
    const now = new Date().toISOString();

    run(
      `UPDATE jobs
       SET title = ?, category = ?, location = ?, employment_type = ?, experience_level = ?,
           salary_min = ?, salary_max = ?, description = ?, requirements = ?, benefits = ?, updated_at = ?
       WHERE id = ?`,
      [
        data.title,
        data.category,
        data.location,
        data.employmentType,
        data.experienceLevel,
        data.salaryMin,
        data.salaryMax,
        data.description,
        data.requirements,
        data.benefits,
        now,
        id,
      ]
    );

    res.json({ job: getJobWithCompany(id), message: "E'lon yangilandi." });
  })
);

// ---------------------------------------------------------------------------
// E'lon holatini o'zgartirish: faol <-> yopilgan
// ---------------------------------------------------------------------------
jobsRouter.patch(
  "/:id/status",
  requireRole("employer"),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ish e'loni topilmadi.");
    getOwnedJobOrFail(id, req.user);

    const status = asString(req.body?.status);
    if (!["active", "closed"].includes(status)) {
      throw badRequest("Holat 'active' yoki 'closed' bo'lishi kerak.", {
        status: "Holat noto'g'ri.",
      });
    }

    run("UPDATE jobs SET status = ?, updated_at = ? WHERE id = ?", [
      status,
      new Date().toISOString(),
      id,
    ]);
    res.json({
      job: getJobWithCompany(id),
      message: status === "active" ? "E'lon qayta faollashtirildi." : "E'lon yopildi.",
    });
  })
);

// ---------------------------------------------------------------------------
// E'lonni o'chirish (egasi)
// ---------------------------------------------------------------------------
jobsRouter.delete(
  "/:id",
  requireRole("employer"),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ish e'loni topilmadi.");
    getOwnedJobOrFail(id, req.user);

    run("DELETE FROM jobs WHERE id = ?", [id]);
    res.json({ message: "E'lon o'chirildi." });
  })
);

// ---------------------------------------------------------------------------
// Saqlanganlarga qo'shish / olib tashlash (ish qidiruvchi)
// ---------------------------------------------------------------------------
jobsRouter.post(
  "/:id/save",
  requireRole("seeker"),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ish e'loni topilmadi.");

    const job = get("SELECT id, status FROM jobs WHERE id = ?", [id]);
    if (!job) throw notFound("Ish e'loni topilmadi.");

    // Avval mavjud saqlanganini tekshiramiz: yopilgan e'lonni ham saqlanganlardan
    // olib tashlash mumkin bo'lishi kerak.
    const existing = get("SELECT 1 AS ok FROM saved_jobs WHERE user_id = ? AND job_id = ?", [
      req.user.id,
      id,
    ]);

    if (existing) {
      run("DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?", [req.user.id, id]);
      return res.json({ saved: false, message: "E'lon saqlanganlardan olib tashlandi." });
    }

    if (job.status !== "active") {
      throw badRequest("Yopilgan e'lonni saqlab bo'lmaydi.");
    }

    run("INSERT INTO saved_jobs (user_id, job_id, created_at) VALUES (?, ?, ?)", [
      req.user.id,
      id,
      new Date().toISOString(),
    ]);
    res.json({ saved: true, message: "E'lon saqlanganlarga qo'shildi." });
  })
);

// ---------------------------------------------------------------------------
// Ish o'rniga ariza yuborish (ish qidiruvchi)
// ---------------------------------------------------------------------------
jobsRouter.post(
  "/:id/apply",
  requireRole("seeker"),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ish e'loni topilmadi.");

    const job = get("SELECT id, status, title FROM jobs WHERE id = ?", [id]);
    if (!job) throw notFound("Ish e'loni topilmadi.");
    if (job.status !== "active") {
      throw badRequest("Bu e'lon yopilgan — ariza qabul qilinmaydi.");
    }

    const coverLetter = cleanText(asString(req.body?.coverLetter));
    if (coverLetter.length < 20 || coverLetter.length > 2000) {
      const message = "Iltimos, o'zingiz haqingizda kamida 20 ta, ko'pi bilan 2000 ta belgidan iborat xat yozing.";
      throw badRequest(message, { coverLetter: message });
    }

    const existing = get("SELECT id FROM applications WHERE job_id = ? AND seeker_id = ?", [
      id,
      req.user.id,
    ]);
    if (existing) {
      throw new ApiError(409, "Siz bu ish o'riniga allaqachon ariza yuborgansiz.");
    }

    const now = new Date().toISOString();
    let applicationId;
    try {
      const result = run(
        `INSERT INTO applications (job_id, seeker_id, cover_letter, status, created_at, updated_at)
         VALUES (?, ?, ?, 'new', ?, ?)`,
        [id, req.user.id, coverLetter, now, now]
      );
      applicationId = Number(result.lastInsertRowid);
    } catch (error) {
      if (String(error?.message || "").includes("UNIQUE")) {
        throw new ApiError(409, "Siz bu ish o'riniga allaqachon ariza yuborgansiz.");
      }
      throw error;
    }

    res.status(201).json({
      application: { id: applicationId, status: "new", createdAt: now },
      message: "Arizangiz muvaffaqiyatli yuborildi! Ish beruvchi tez orada ko'rib chiqadi.",
    });
  })
);
