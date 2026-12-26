import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Clock,
  GraduationCap,
  MapPin,
  Wallet,
} from "lucide-react";
import { CompanyLogo } from "./ui.jsx";
import { categoryMeta } from "../lib/catalog.js";
import { excerpt, formatSalary, timeAgo } from "../lib/format.js";

export default function JobCard({ job, action, compact = false }) {
  const cat = categoryMeta(job.category);
  const CatIcon = cat.icon;
  const closed = job.status === "closed";

  return (
    <article className={`job-card${closed ? " job-card-closed" : ""}${compact ? " job-card-compact" : ""}`}>
      <div className="job-card-main">
        <div className="job-card-top">
          <CompanyLogo name={job.companyName} size={52} />
          <div className="job-card-title-wrap">
            <h3 className="job-card-title">
              <Link to={`/jobs/${job.id}`}>{job.title}</Link>
            </h3>
            <p className="job-card-company">
              <span className="job-card-company-name">{job.companyName || "Kompaniya"}</span>
              <span className="dot" aria-hidden="true">
                ·
              </span>
              <span className="job-card-cat">
                <CatIcon size={14} aria-hidden="true" />
                {job.category}
              </span>
            </p>
          </div>
          {action && <div className="job-card-action">{action}</div>}
        </div>

        <div className="job-card-chips">
          <span className="chip">
            <MapPin size={14} aria-hidden="true" />
            {job.location}
          </span>
          <span className="chip">
            <Briefcase size={14} aria-hidden="true" />
            {job.employmentType}
          </span>
          <span className="chip">
            <GraduationCap size={14} aria-hidden="true" />
            {job.experienceLevel}
          </span>
          {closed && <span className="badge badge-gray">Yopilgan</span>}
        </div>

        {!compact && <p className="job-card-excerpt">{excerpt(job.description, 175)}</p>}
      </div>

      <div className="job-card-side">
        <div className="job-card-salary">
          <Wallet size={17} aria-hidden="true" />
          <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
        </div>
        <div className="job-card-meta">
          <span className="job-card-time">
            <Clock size={14} aria-hidden="true" />
            {timeAgo(job.createdAt)}
          </span>
          <Link to={`/jobs/${job.id}`} className="job-card-link" aria-label={`${job.title} — batafsil`}>
            Batafsil
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Saqlanganlar ro'yxatidagi karta uchun "\u2014 saqlanganlardan olib tashlash" tugmasi. */
export function SaveToggleButton({ saved, onClick, busy, label }) {
  return (
    <button
      type="button"
      className={`icon-btn save-toggle${saved ? " is-saved" : ""}`}
      onClick={onClick}
      disabled={busy}
      aria-label={label || (saved ? "Saqlanganlardan olib tashlash" : "Saqlash")}
      title={label || (saved ? "Saqlanganlardan olib tashlash" : "Saqlash")}
    >
      <Bookmark size={19} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
