import express from "express";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
} from "../../../shared/constants.js";
import { all, get, run } from "../db.js";
import { requireRole } from "../middleware/auth.js";
import { badRequest, forbidden, notFound } from "../utils/http.js";
import { mapEmployerApplication, mapJob } from "../utils/mappers.js";
import { asString, parsePositiveInt } from "../utils/validators.js";

export const employerRouter = express.Router();

employerRouter.use(requireRole("employer"));

// Ish beruvchining e'lonlari + umumiy statistika
employerRouter.get("/jobs", (req, res) => {
  const rows = all(
    `SELECT j.*, u.company_name, u.company_website, u.company_size, u.company_description,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applications_count,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'new') AS new_applications_count
     FROM jobs j
     JOIN users u ON u.id = j.employer_id
     WHERE j.employer_id = ?
     ORDER BY (j.status = 'active') DESC, j.created_at DESC`,
    [req.user.id]
  );

  const items = rows.map((row) => ({
    ...mapJob(row),
    applicationsCount: Number(row.applications_count),
    newApplicationsCount: Number(row.new_applications_count),
  }));

  const stats = {
    total: items.length,
    active: items.filter((item) => item.status === "active").length,
    closed: items.filter((item) => item.status === "closed").length,
    applications: items.reduce((sum, item) => sum + item.applicationsCount, 0),
    newApplications: items.reduce((sum, item) => sum + item.newApplicationsCount, 0),
  };

  res.json({ items, stats });
});

// Bitta e'lon bo'yicha kelgan arizalar
employerRouter.get("/jobs/:id/applications", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ish e'loni topilmadi.");

    const jobRow = get(
      `SELECT j.*, u.company_name, u.company_website, u.company_size, u.company_description
       FROM jobs j
       JOIN users u ON u.id = j.employer_id
       WHERE j.id = ?`,
      [id]
    );
    if (!jobRow) throw notFound("Ish e'loni topilmadi.");
    if (Number(jobRow.employer_id) !== Number(req.user.id)) {
      throw forbidden("Bu e'lon sizga tegishli emas.");
    }

    const statusFilter = APPLICATION_STATUSES.includes(asString(req.query.status))
      ? asString(req.query.status)
      : "";
    const params = [id];
    let statusSql = "";
    if (statusFilter) {
      statusSql = " AND a.status = ?";
      params.push(statusFilter);
    }

    const rows = all(
      `SELECT a.id, a.status, a.cover_letter, a.created_at, a.updated_at, a.seeker_id,
              u.name AS applicant_name, u.email AS applicant_email, u.phone AS applicant_phone,
              u.location AS applicant_location, u.bio AS applicant_bio, u.skills AS applicant_skills
       FROM applications a
       JOIN users u ON u.id = a.seeker_id
       WHERE a.job_id = ?${statusSql}
       ORDER BY a.created_at DESC`,
      params
    );

    const countRows = all(
      "SELECT status, COUNT(*) AS c FROM applications WHERE job_id = ? GROUP BY status",
      [id]
    );
    const counts = { all: 0, new: 0, reviewed: 0, accepted: 0, rejected: 0 };
    for (const row of countRows) {
      const value = Number(row.c);
      if (row.status in counts) counts[row.status] = value;
      counts.all += value;
    }

    res.json({
      job: mapJob(jobRow),
      items: rows.map(mapEmployerApplication),
      counts,
    });
  } catch (error) {
    next(error);
  }
});

// Ariza holatini o'zgartirish (yangi -> ko'rib chiqilgan -> qabul/rad)
employerRouter.patch("/applications/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) throw notFound("Ariza topilmadi.");

    const status = asString(req.body?.status);
    if (!APPLICATION_STATUSES.includes(status)) {
      throw badRequest("Ariza holatini ro'yxatdan tanlang.", {
        status: "Ariza holati noto'g'ri.",
      });
    }

    const row = get(
      `SELECT a.id, a.status, j.employer_id
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = ?`,
      [id]
    );
    if (!row) throw notFound("Ariza topilmadi.");
    if (Number(row.employer_id) !== Number(req.user.id)) {
      throw forbidden("Bu ariza sizning e'loningizga tegishli emas.");
    }

    const now = new Date().toISOString();
    run("UPDATE applications SET status = ?, updated_at = ? WHERE id = ?", [status, now, id]);

    res.json({
      application: {
        id,
        status,
        statusLabel: APPLICATION_STATUS_LABELS[status],
        updatedAt: now,
      },
      message: "Ariza holati yangilandi.",
    });
  } catch (error) {
    next(error);
  }
});
