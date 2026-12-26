import express from "express";
import { COMPANY_SIZES, LOCATIONS } from "../../../shared/constants.js";
import { get, run } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, badRequest, firstError, unauthorized } from "../utils/http.js";
import { mapUser } from "../utils/mappers.js";
import {
  asString,
  cleanText,
  isValidPhone,
  normalizeWebsite,
} from "../utils/validators.js";

export const profileRouter = express.Router();

profileRouter.patch(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const userRow = get("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (!userRow) throw unauthorized();

    const body = req.body || {};
    const fields = {};
    const updates = {};

    const name = cleanText(asString(body.name)).replace(/\s+/g, " ");
    if (name.length < 2 || name.length > 60) {
      fields.name = "Ismingizni kiriting (2 tadan 60 tagacha belgi).";
    }
    updates.name = name;

    const phone = cleanText(asString(body.phone)).replace(/\s{2,}/g, " ");
    if (!isValidPhone(phone)) {
      fields.phone = "Telefon raqamini to'g'ri kiriting (masalan: +998 90 123 45 67).";
    }
    updates.phone = phone;

    const location = asString(body.location).trim();
    if (location && !LOCATIONS.includes(location)) {
      fields.location = "Hududni ro'yxatdan tanlang.";
    }
    updates.location = location;

    if (userRow.role === "seeker") {
      const bio = cleanText(asString(body.bio));
      if (bio.length > 1000) fields.bio = "Bio 1000 ta belgidan oshmasligi kerak.";
      updates.bio = bio;

      const skills = cleanText(asString(body.skills)).replace(/\s*\n\s*/g, ", ");
      if (skills.length > 300) fields.skills = "Ko'nikmalar ro'yxati 300 ta belgidan oshmasligi kerak.";
      updates.skills = skills;
    } else {
      const companyName = cleanText(asString(body.companyName)).replace(/\s+/g, " ");
      if (companyName.length < 2 || companyName.length > 80) {
        fields.companyName = "Kompaniya nomini kiriting (2 tadan 80 tagacha belgi).";
      }
      updates.company_name = companyName;

      const website = normalizeWebsite(body.companyWebsite);
      if (website === null) {
        fields.companyWebsite = "Veb-sayt manzilini to'g'ri kiriting (masalan: example.uz).";
      }
      updates.company_website = website || "";

      const companySize = asString(body.companySize).trim();
      if (companySize && !COMPANY_SIZES.includes(companySize)) {
        fields.companySize = "Xodimlar sonini ro'yxatdan tanlang.";
      }
      updates.company_size = companySize;

      const companyDescription = cleanText(asString(body.companyDescription));
      if (companyDescription.length > 1500) {
        fields.companyDescription = "Kompaniya tavsifi 1500 ta belgidan oshmasligi kerak.";
      }
      updates.company_description = companyDescription;
    }

    if (Object.keys(fields).length > 0) {
      throw badRequest(firstError(fields), fields);
    }

    const keys = Object.keys(updates);
    const sql = `UPDATE users SET ${keys.map((key) => `${key} = ?`).join(", ")} WHERE id = ?`;
    run(sql, [...keys.map((key) => updates[key]), userRow.id]);

    const updated = get("SELECT * FROM users WHERE id = ?", [userRow.id]);
    res.json({ user: mapUser(updated), message: "Profil ma'lumotlaringiz saqlandi." });
  })
);
