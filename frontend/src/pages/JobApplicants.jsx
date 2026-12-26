import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import {
  Avatar,
  CompanyLogo,
  Notice,
  PageLoader,
  Skeleton,
  Spinner,
  StatusBadge,
} from "../components/ui.jsx";
import { APPLICATION_STATUSES } from "../../../shared/constants.js";
import { ApiError, api } from "../lib/api.js";
import { STATUS_META } from "../lib/catalog.js";
import { formatDate, formatSalary, timeAgo } from "../lib/format.js";
import { useToast } from "../lib/toast.jsx";

const FILTER_TABS = [
  { key: "all", label: "Barchasi" },
  { key: "new", label: "Yangi" },
  { key: "reviewed", label: "Ko'rib chiqilgan" },
  { key: "accepted", label: "Qabul qilingan" },
  { key: "rejected", label: "Rad etilgan" },
];

function ApplicantSkeleton() {
  return (
    <div className="applicant card" aria-hidden="true">
      <div className="applicant-head">
        <div className="applicant-person">
          <Skeleton width={50} height={50} radius={999} style={{ flexShrink: 0 }} />
          <div>
            <Skeleton width={180} height={18} />
            <Skeleton width={140} height={13} style={{ marginTop: 8 }} />
          </div>
        </div>
        <Skeleton width={110} height={26} radius={999} />
      </div>
      <div className="applicant-contact">
        <Skeleton width={200} height={32} radius={999} />
        <Skeleton width={160} height={32} radius={999} />
      </div>
      <Skeleton width="94%" height={13} style={{ marginTop: 18 }} />
      <Skeleton width="86%" height={13} style={{ marginTop: 8 }} />
      <Skeleton width="70%" height={13} style={{ marginTop: 8 }} />
    </div>
  );
}

function ApplicantCard({ application, actionBusy, onStatusChange }) {
  const { applicant } = application;
  const skills = String(applicant.skills || "")
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const status = application.status;
  const isBusy = Boolean(actionBusy);
  const wasUpdated = application.updatedAt && application.updatedAt !== application.createdAt;

  const actions = [];
  if (status === "new") {
    actions.push({ to: "reviewed", label: "Ko'rib chiqildi", className: "btn-secondary", icon: Eye });
    actions.push({ to: "accepted", label: "Qabul qilish", className: "btn-success", icon: CheckCircle2 });
    actions.push({ to: "rejected", label: "Rad etish", className: "btn-danger", icon: XCircle });
  } else if (status === "reviewed") {
    actions.push({ to: "accepted", label: "Qabul qilish", className: "btn-success", icon: CheckCircle2 });
    actions.push({ to: "rejected", label: "Rad etish", className: "btn-danger", icon: XCircle });
  } else if (status === "accepted") {
    actions.push({ to: "reviewed", label: "Qayta ko'rib chiqish", className: "btn-secondary", icon: RotateCcw });
    actions.push({ to: "rejected", label: "Rad etish", className: "btn-danger", icon: XCircle });
  } else {
    actions.push({ to: "reviewed", label: "Qayta ko'rib chiqish", className: "btn-secondary", icon: RotateCcw });
    actions.push({ to: "accepted", label: "Qabul qilish", className: "btn-success", icon: CheckCircle2 });
  }

  return (
    <article className={`applicant card applicant-${status}`}>
      <div className="applicant-head">
        <div className="applicant-person">
          <Avatar name={applicant.name} size={52} />
          <div>
            <h3>{applicant.name}</h3>
            <p>
              {applicant.location ? (
                <>
                  <MapPin size={13} aria-hidden="true" /> {applicant.location}
                  <span className="dot" aria-hidden="true">
                    ·
                  </span>
                </>
              ) : null}
              <Clock size={13} aria-hidden="true" /> {timeAgo(application.createdAt)} ariza yubordi
            </p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="applicant-contact">
        <a href={`mailto:${applicant.email}`} className="contact-pill">
          <Mail size={15} aria-hidden="true" />
          {applicant.email}
        </a>
        {applicant.phone ? (
          <a href={`tel:${applicant.phone.replace(/[^\d+]/g, "")}`} className="contact-pill">
            <Phone size={15} aria-hidden="true" />
            {applicant.phone}
          </a>
        ) : (
          <span className="contact-pill contact-missing">
            <Phone size={15} aria-hidden="true" />
            Telefon raqami ko'rsatilmagan
          </span>
        )}
      </div>

      {skills.length > 0 && (
        <div className="applicant-block">
          <span className="applicant-label">Ko'nikmalar</span>
          <div className="skill-chips">
            {skills.map((skill) => (
              <span key={skill} className="chip skill-chip">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {applicant.bio && (
        <div className="applicant-block">
          <span className="applicant-label">Nomzod haqida</span>
          <p className="applicant-bio">{applicant.bio}</p>
        </div>
      )}

      <div className="applicant-block">
        <span className="applicant-label">Qisqa xat</span>
        <blockquote className="applicant-letter">{application.coverLetter}</blockquote>
      </div>

      <div className="applicant-foot">
        <span className="applicant-date">
          Yuborilgan: {formatDate(application.createdAt)}
          {wasUpdated ? ` · Yangilangan: ${formatDate(application.updatedAt)}` : ""}
        </span>
        <div className="applicant-actions">
          {actions.map((action) => {
            const Icon = action.icon;
            const thisBusy = actionBusy?.id === application.id && actionBusy?.status === action.to;
            return (
              <button
                key={action.to}
                type="button"
                className={`btn ${action.className} btn-sm`}
                onClick={() => onStatusChange(application, action.to)}
                disabled={isBusy}
              >
                {thisBusy ? <Spinner size={15} /> : <Icon size={15} aria-hidden="true" />}
                {action.label}
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default function JobApplicants() {
  const { id } = useParams();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawFilter = searchParams.get("status") || "all";
  const filter = APPLICATION_STATUSES.includes(rawFilter) ? rawFilter : "all";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [fatal, setFatal] = useState(null); // "notfound" | "forbidden"
  const [reloadKey, setReloadKey] = useState(0);
  const [actionBusy, setActionBusy] = useState(null);

  useEffect(() => {
    document.title = "Kelgan arizalar — IshBor";
  }, []);

  const load = useCallback(
    async (statusValue, { silent = false } = {}) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      try {
        const query = statusValue && statusValue !== "all" ? { status: statusValue } : undefined;
        const result = await api(`/employer/jobs/${id}/applications`, { query });
        setData(result);
        setError("");
        setFatal(null);
        if (result?.job?.title) {
          document.title = `${result.job.title} — kelgan arizalar | IshBor`;
        }
      } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
          setFatal(err.status === 404 ? "notfound" : "forbidden");
          setData(null);
        } else if (silent) {
          toast.error(err.message || "Arizalarni yangilab bo'lmadi.");
        } else {
          setError(err.message || "Arizalarni yuklab bo'lmadi.");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id, toast]
  );

  useEffect(() => {
    load(filter);
  }, [load, filter, reloadKey]);

  function switchFilter(nextFilter) {
    if (nextFilter === filter) return;
    setSearchParams(nextFilter === "all" ? {} : { status: nextFilter }, { replace: true });
  }

  async function handleStatusChange(application, status) {
    if (actionBusy) return;
    setActionBusy({ id: application.id, status });
    try {
      await api(`/employer/applications/${application.id}`, { method: "PATCH", body: { status } });
      const label = STATUS_META[status]?.label || status;
      toast.success(`Ariza «${label}» deb belgilandi.`);
      await load(filter, { silent: true });
    } catch (err) {
      toast.error(err.message || "Ariza holatini o'zgartirib bo'lmadi.");
    } finally {
      setActionBusy(null);
    }
  }

  if (fatal === "notfound") {
    return (
      <div className="container state-page">
        <EmptyState
          icon={FileText}
          title="E'lon topilmadi"
          text="Bu e'lon o'chirilgan yoki manzil noto'g'ri bo'lishi mumkin."
          action={
            <Link to="/employer" className="btn btn-primary">
              Kabinetga qaytish
            </Link>
          }
        />
      </div>
    );
  }

  if (fatal === "forbidden") {
    return (
      <div className="container state-page">
        <EmptyState
          icon={Users}
          title="Ruxsat yo'q"
          text="Bu e'lon sizning kompaniyangizga tegishli emas, shuning uchun uning arizalarini ko'ra olmaysiz."
          action={
            <Link to="/employer" className="btn btn-primary">
              O'z kabinetimga qaytish
            </Link>
          }
        />
      </div>
    );
  }

  if (loading && !data) {
    return <PageLoader label="Arizalar yuklanmoqda..." />;
  }

  const job = data?.job;
  const counts = data?.counts || { all: 0, new: 0, reviewed: 0, accepted: 0, rejected: 0 };
  const items = data?.items || [];

  return (
    <div className="applicants-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Navigatsiya">
          <Link to="/employer">Ish beruvchi kabineti</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Kelgan arizalar</span>
        </nav>

        {job && (
          <div className="appl-head card">
            <div className="appl-head-main">
              <CompanyLogo name={job.companyName} size={62} />
              <div className="appl-head-info">
                <span className="section-eyebrow">E'lon arizalari</span>
                <h1>{job.title}</h1>
                <div className="appl-head-meta">
                  <span className={`badge ${job.status === "active" ? "badge-green" : "badge-gray"}`}>
                    {job.status === "active" ? "Faol e'lon" : "Yopilgan e'lon"}
                  </span>
                  <span className="chip">
                    <Wallet size={14} aria-hidden="true" />
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </span>
                  <span className="chip">
                    <MapPin size={14} aria-hidden="true" />
                    {job.location}
                  </span>
                </div>
              </div>
            </div>
            <div className="appl-head-actions">
              <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
                E'lonni ko'rish
              </Link>
              <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-secondary btn-sm">
                <Pencil size={15} aria-hidden="true" />
                Tahrirlash
              </Link>
            </div>
          </div>
        )}

        <div className="tabs tabs-scroll" role="tablist" aria-label="Arizalar holati bo'yicha filtr">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              className={`tab-btn${filter === tab.key ? " is-active" : ""}`}
              onClick={() => switchFilter(tab.key)}
            >
              {tab.label}
              <span className="tab-count">{counts[tab.key] ?? 0}</span>
            </button>
          ))}
        </div>

        {error && !data ? (
          <Notice
            type="error"
            title="Arizalarni yuklab bo'lmadi"
            action={
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
                Qayta urinish
              </button>
            }
          >
            {error}
          </Notice>
        ) : loading ? (
          <div className="applicant-list">
            <ApplicantSkeleton />
            <ApplicantSkeleton />
          </div>
        ) : items.length === 0 ? (
          counts.all === 0 ? (
            <EmptyState
              icon={Users}
              title="Hozircha arizalar yo'q"
              text="E'loningiz saytda faol. Nomzodlar ariza yuborishi bilan ular shu sahifada paydo bo'ladi. E'lon tavsifini yanada jozibador qilib, ko'proq nomzod jalb qilishingiz mumkin."
              action={
                <Link to={`/employer/jobs/${job?.id || id}/edit`} className="btn btn-primary">
                  <Pencil size={16} aria-hidden="true" />
                  E'lonni tahrirlash
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={FileText}
              title="Bu bo'limda arizalar yo'q"
              text="Boshqa holatdagi arizalarni ko'rish uchun «Barchasi» bo'limiga o'ting."
              action={
                <button type="button" className="btn btn-secondary" onClick={() => switchFilter("all")}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Barcha arizalarni ko'rish
                </button>
              }
            />
          )
        ) : (
          <div className={`applicant-list${refreshing ? " is-refreshing" : ""}`}>
            {items.map((application) => (
              <ApplicantCard
                key={application.id}
                application={application}
                actionBusy={actionBusy}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
