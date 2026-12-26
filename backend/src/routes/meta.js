import express from "express";
import {
  CATEGORIES,
  COMPANY_SIZES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  LOCATIONS,
} from "../../../shared/constants.js";
import { all, get } from "../db.js";

export const metaRouter = express.Router();

// Sayt uchun umumiy ma'lumotnoma: ro'yxatlar va statistika
metaRouter.get("/", (req, res) => {
  const activeJobs = Number(get("SELECT COUNT(*) AS c FROM jobs WHERE status = 'active'").c);
  const companies = Number(
    get("SELECT COUNT(DISTINCT employer_id) AS c FROM jobs WHERE status = 'active'").c
  );
  const seekers = Number(get("SELECT COUNT(*) AS c FROM users WHERE role = 'seeker'").c);
  const applications = Number(get("SELECT COUNT(*) AS c FROM applications").c);

  const categoryRows = all(
    "SELECT category, COUNT(*) AS count FROM jobs WHERE status = 'active' GROUP BY category"
  );
  const categoryCounts = Object.fromEntries(CATEGORIES.map((category) => [category, 0]));
  for (const row of categoryRows) {
    if (row.category in categoryCounts) categoryCounts[row.category] = Number(row.count);
  }

  res.json({
    categories: CATEGORIES,
    locations: LOCATIONS,
    employmentTypes: EMPLOYMENT_TYPES,
    experienceLevels: EXPERIENCE_LEVELS,
    companySizes: COMPANY_SIZES,
    stats: { activeJobs, companies, seekers, applications },
    categoryCounts,
  });
});
