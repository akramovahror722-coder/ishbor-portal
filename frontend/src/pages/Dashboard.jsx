import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Send,
  UserRound,
  Wallet,
} from "lucide-react";
import JobCard, { SaveToggleButton } from "../components/JobCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { CompanyLogo, Notice, Skeleton, StatusBadge } from "../components/ui.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { STATUS_META } from "../lib/catalog.js";
import { formatDate, formatSalary, formatNumber } from "../lib/format.js";
import { useToast } from "../lib/toast.jsx";

function ApplicationCard({ application }) {
  const [expanded, setExpanded] = useState(false);
  const meta = STATUS_META[application.status];
  const { job } = application;
  const isLong = application.coverLetter.length > 170;
  const wasUpdated = application.updatedAt && application.updatedAt !== application.createdAt;

  return (
    <article className={`app-card card app-card-${application.status}`}>
      <div className="app-card-top">
        <div className="app-job">
          <CompanyLogo name={job.companyName} size={50} />
          <div className="app-job-info">
            <h3>
              <Link to={`/jobs/${job.id}`}>{job.title}</Link>
            </h3>
            <p>
              <span>{job.companyName || "Kompaniya"}</span>
              <span className="dot" aria-hidden="true">
                ·
              </span>
              <span className="app-job-loc">
                <MapPin size={13} aria-hidden="true" />
                {job.location}
              </span>
              <span className="dot" aria-hidden="true">
                ·
              </span>
              <span>{job.employmentType}</span>
            </p>
          </div>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="app-chips">
        <span className="chip">
          <Wallet size={14} aria-hidden="true" />
          {formatSalary(job.salaryMin, job.salaryMax)}
        </span>
        <span className="chip">
          <Send size={13} aria-hidden="true" />
          Yuborilgan: {formatDate(application.createdAt)}
        </span>
        {wasUpdated && (
          <span className="chip">
            <Clock size={13} aria-hidden="true" />
            Yangilangan: {formatDate(application.updatedAt)}
          </span>
        )}
        {job.status === "closed" && <span className="badge badge-gray">E'lon yopilgan</span>}
      </div>

      {meta && (
        <p className={`app-status-line app-status-${application.status}`}>
          <meta.icon size={16} aria-hidden="true" />
          <span>{meta.hint}</span>
        </p>
      )}

      <div className="app-letter">
        <span className="app-letter-label">Sizning qisqa xatingiz</span>
        <p className={expanded ? "" : "clamp-2"}>{application.coverLetter}</p>
        {isLong && (
          <button type="button" className="text-btn" onClick={() => setExpanded((open) => !open)}>
            {expanded ? "Qisqartirish" : "To'liq ko'rish"}
          </button>
        )}
      </div>

      <div className="app-actions">
        <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
          E'lonni ko'rish <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function ApplicationSkeleton() {
  return (
    <div className="app-card card" aria-hidden="true">
      <div className="app-card-top">
        <div className="app-job">
          <Skeleton width={50} height={50} radius={14} style={{ flexShrink: 0 }} />
          <div className="app-job-info">
            <Skeleton width="55%" height={17} />
            <Skeleton width="38%" height={13} style={{ marginTop: 8 }} />
          </div>
        </div>
        <Skeleton width={110} height={28} radius={999} />
      </div>
      <div className="app-chips">
        <Skeleton width={140} height={26} radius={8} />
        <Skeleton width={170} height={26} radius={8} />
      </div>
      <Skeleton width="90%" height={13} style={{ marginTop: 16 }} />
      <Skeleton width="70%" height={13} style={{ marginTop: 8 }} />
    </div>
  );
}

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "saved" ? "saved" : "applications";

  const [applications, setApplications] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [appsData, savedData] = await Promise.all([
        api("/seeker/applications"),
        api("/seeker/saved"),
      ]);
      setApplications(appsData.items || []);
      setSaved(savedData.items || []);
    } catch (err) {
      setError(err.message || "Ma'lumotlarni yuklab bo'lmadi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Shaxsiy kabinet — IshBor";
  }, []);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  // Profil holati yangilangan bo'lsa (masalan, profil sahifasida to'ldirilgach) yangilab turamiz.
  useEffect(() => {
    let alive = true;
    api("/auth/me")
      .then((data) => {
        if (alive && data?.user) updateUser(data.user);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [updateUser]);

  function switchTab(nextTab) {
    setSearchParams(nextTab === "saved" ? { tab: "saved" } : {}, { replace: true });
  }

  async function removeSaved(jobId) {
    if (removingId) return;
    setRemovingId(jobId);
    try {
      const result = await api(`/jobs/${jobId}/save`, { method: "POST" });
      setSaved((list) => list.filter((job) => job.id !== jobId));
      toast.success(result.message || "E'lon saqlanganlardan olib tashlandi.");
    } catch (err) {
      toast.error(err.message || "Amalni bajarib bo'lmadi.");
    } finally {
      setRemovingId(null);
    }
  }

  const firstName = user?.name ? user.name.split(" ")[0] : "";
  const acceptedCount = applications.filter((app) => app.status === "accepted").length;
  const inProgressCount = applications.filter((app) => app.status === "new" || app.status === "reviewed").length;
  const profileIncomplete = !user?.phone || (!user?.bio && !user?.skills);

  return (
    <div className="dash-page">
      <div className="container">
        <div className="dash-head">
          <div>
            <span className="section-eyebrow">Shaxsiy kabinet</span>
            <h1>Salom, {firstName}!</h1>
            <p>Arizalaringiz holatini kuzatib boring va saqlangan ish o'rinlarini ko'rib chiqing.</p>
          </div>
          <div className="dash-head-actions">
            <Link to="/profile" className="btn btn-secondary">
              <UserRound size={17} aria-hidden="true" />
              Profilni tahrirlash
            </Link>
            <Link to="/jobs" className="btn btn-primary">
              <Briefcase size={17} aria-hidden="true" />
              Ish qidirish
            </Link>
          </div>
        </div>

        {profileIncomplete && (
          <Notice
            type="info"
            icon={UserRound}
            title="Profilingizni to'ldiring"
            className="dash-notice"
            action={
              <Link to="/profile" className="btn btn-secondary btn-sm">
                To'ldirish
              </Link>
            }
          >
            Telefon raqami, bio va ko'nikmalaringizni qo'shsangiz, ish beruvchilar sizni yaxshiroq tanib
            oladi va tezroq bog'lanadi.
          </Notice>
        )}

        <div className="dash-stats">
          <div className="dash-stat card">
            <span className="dash-stat-icon dash-stat-indigo" aria-hidden="true">
              <Send size={20} />
            </span>
            <div>
              <strong>{loading ? "—" : formatNumber(applications.length)}</strong>
              <span>Yuborilgan arizalar</span>
            </div>
          </div>
          <div className="dash-stat card">
            <span className="dash-stat-icon dash-stat-amber" aria-hidden="true">
              <Clock size={20} />
            </span>
            <div>
              <strong>{loading ? "—" : formatNumber(inProgressCount)}</strong>
              <span>Ko'rib chiqilmoqda</span>
            </div>
          </div>
          <div className="dash-stat card">
            <span className="dash-stat-icon dash-stat-green" aria-hidden="true">
              <CheckCircle2 size={20} />
            </span>
            <div>
              <strong>{loading ? "—" : formatNumber(acceptedCount)}</strong>
              <span>Qabul qilingan</span>
            </div>
          </div>
        </div>

        <div className="tabs" role="tablist" aria-label="Kabinet bo'limlari">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "applications"}
            className={`tab-btn${tab === "applications" ? " is-active" : ""}`}
            onClick={() => switchTab("applications")}
          >
            <FileText size={17} aria-hidden="true" />
            Arizalarim
            <span className="tab-count">{loading ? "…" : applications.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "saved"}
            className={`tab-btn${tab === "saved" ? " is-active" : ""}`}
            onClick={() => switchTab("saved")}
          >
            <Bookmark size={17} aria-hidden="true" />
            Saqlanganlar
            <span className="tab-count">{loading ? "…" : saved.length}</span>
          </button>
        </div>

        {error ? (
          <Notice
            type="error"
            title="Ma'lumotlarni yuklab bo'lmadi"
            action={
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
                Qayta urinish
              </button>
            }
          >
            {error}
          </Notice>
        ) : tab === "applications" ? (
          loading ? (
            <div className="app-list">
              <ApplicationSkeleton />
              <ApplicationSkeleton />
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Hali ariza yubormagansiz"
              text="O'zingizga mos ish o'rnini topib, bir necha bosishda ariza yuboring — holatini shu yerda kuzatib borasiz."
              action={
                <Link to="/jobs" className="btn btn-primary">
                  Ishlarni ko'rish <ArrowRight size={17} aria-hidden="true" />
                </Link>
              }
            />
          ) : (
            <div className="app-list">
              {applications.map((application) => (
                <ApplicationCard key={application.id} application={application} />
              ))}
            </div>
          )
        ) : loading ? (
          <div className="jobs-list">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="job-card job-card-skeleton" aria-hidden="true">
                <div className="job-card-main">
                  <div className="job-card-top">
                    <Skeleton width={52} height={52} radius={14} style={{ flexShrink: 0 }} />
                    <div className="job-card-skeleton-lines">
                      <Skeleton width="60%" height={18} />
                      <Skeleton width="36%" height={13} style={{ marginTop: 8 }} />
                    </div>
                  </div>
                  <div className="job-card-skeleton-chips">
                    <Skeleton width={88} height={26} radius={8} />
                    <Skeleton width={104} height={26} radius={8} />
                  </div>
                  <Skeleton width="90%" height={13} style={{ marginTop: 14 }} />
                </div>
                <div className="job-card-side">
                  <Skeleton width={130} height={34} radius={10} />
                </div>
              </div>
            ))}
          </div>
        ) : saved.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Saqlangan e'lonlar yo'q"
            text="Yoqqan ish e'lonlarini saqlab qo'ying — keyin ularni shu yerdan tez topib, ariza yuborasiz."
            action={
              <Link to="/jobs" className="btn btn-primary">
                Ishlarni ko'rish <ArrowRight size={17} aria-hidden="true" />
              </Link>
            }
          />
        ) : (
          <div className="jobs-list">
            {saved.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                action={
                  <SaveToggleButton
                    saved
                    busy={removingId === job.id}
                    onClick={() => removeSaved(job.id)}
                    label="Saqlanganlardan olib tashlash"
                  />
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
