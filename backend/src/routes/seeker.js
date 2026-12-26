import express from "express";
import { all } from "../db.js";
import { requireRole } from "../middleware/auth.js";
import { mapJob, mapSeekerApplication } from "../utils/mappers.js";

export const seekerRouter = express.Router();

seekerRouter.use(requireRole("seeker"));

// Ish qidiruvchining yuborgan arizalari
seekerRouter.get("/applications", (req, res) => {
  const rows = all(
    `SELECT a.id, a.status, a.cover_letter, a.created_at, a.updated_at,
            j.id AS job_id, j.title, j.category, j.location, j.employment_type, j.experience_level,
            j.salary_min, j.salary_max, j.status AS job_status,
            u.company_name
     FROM applications a
     JOIN jobs j ON j.id = a.job_id
     JOIN users u ON u.id = j.employer_id
     WHERE a.seeker_id = ?
     ORDER BY a.created_at DESC`,
    [req.user.id]
  );

  res.json({ items: rows.map(mapSeekerApplication) });
});

// Ish qidiruvchi saqlagan e'lonlar
seekerRouter.get("/saved", (req, res) => {
  const rows = all(
    `SELECT j.*, u.company_name, u.company_website, u.company_size, u.company_description,
            s.created_at AS saved_at
     FROM saved_jobs s
     JOIN jobs j ON j.id = s.job_id
     JOIN users u ON u.id = j.employer_id
     WHERE s.user_id = ?
     ORDER BY s.created_at DESC`,
    [req.user.id]
  );

  res.json({
    items: rows.map((row) => ({ ...mapJob(row), savedAt: row.saved_at })),
  });
});
