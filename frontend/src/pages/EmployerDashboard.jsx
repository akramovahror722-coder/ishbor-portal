import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import Modal from "../components/Modal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { CompanyLogo, Notice, Skeleton, Spinner } from "../components/ui.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { formatDate, formatNumber, formatSalary } from "../lib/format.js";
import { useToast } from "../lib/toast.jsx";

function JobRowSkeleton() {
  return (
    <div className="emp-job card" aria-hidden="true">
      <div className="emp-job-main">
        <div className="emp-job-top">
          <Skeleton width={50} height={50} radius={14} style={{ flexShrink: 0 }} />
          <div className="emp-job-info">
            <Skeleton width="50%" height={18} />
            <Skeleton width="35%" height={13} style={{ marginTop: 8 }} />
          </div>
          <Skeleton width={70} height={26} radius={999} />
        </div>
        <div className="emp-job-meta">
          <Skeleton width={150} height={26} radius={8} />
          <Skeleton width={120} height={26} radius={8} />
        </div>
      </div>
      <div className="emp-job-side">
        <Skeleton width="100%" height={64} radius={14} />
        <div className="emp-job-actions">
          <Skeleton width={92} height={34} radius={10} />
          <Skeleton width={84} height={34} radius={10} />
          <Skeleton width={92} height={34} radius={10} />
        </div>
      </div>
    </div>
  );
}

export default function EmployerDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, closed: 0, applications: 0, newApplications: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await api("/employer/jobs");
      setItems(data.items || []);
      setStats(data.stats || { total: 0, active: 0, closed: 0, applications: 0, newApplications: 0 });
      setError("");
    } catch (err) {
      if (!silent) setError(err.message || "Ma'lumotlarni yuklab bo'lmadi.");
      else toast.error(err.message || "Ma'lumotlarni yangilab bo'lmadi.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    document.title = "Ish beruvchi kabineti — IshBor";
  }, []);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  async function toggleStatus(job) {
    if (busyId) return;
    const nextStatus = job.status === "active" ? "closed" : "active";
    setBusyId(job.id);
    try {
      const result = await api(`/jobs/${job.id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      toast.success(result.message || "E'lon holati yangilandi.");
      await load({ silent: true });
    } catch (err) {
      toast.error(err.message || "E'lon holatini o'zgartirib bo'lmadi.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const result = await api(`/jobs/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(result.message || "E'lon o'chirildi.");
      setDeleteTarget(null);
      await load({ silent: true });
    } catch (err) {
      toast.error(err.message || "E'lonni o'chirib bo'lmadi.");
    } finally {
      setDeleting(false);
    }
  }

  const firstName = user?.name ? user.name.split(" ")[0] : "";
  const companyLabel = user?.companyName || "Kompaniyangiz";

  const statCards = [
    { label: "Jami e'lonlar", value: stats.total, icon: Briefcase, tone: "indigo" },
    { label: "Faol e'lonlar", value: stats.active, icon: CheckCircle2, tone: "green" },
    { label: "Jami arizalar", value: stats.applications, icon: Users, tone: "teal" },
    { label: "Yangi arizalar", value: stats.newApplications, icon: Sparkles, tone: "amber" },
  ];

  return (
    <div className="dash-page employer-page">
      <div className="container">
        <div className="dash-head">
          <div>
            <span className="section-eyebrow">Ish beruvchi kabineti</span>
            <h1>Xush kelibsiz, {firstName}!</h1>
            <p>
              <strong>{companyLabel}</strong> kompaniyasining e'lonlari va kelgan arizalarini shu yerdan
              boshqaring.
            </p>
          </div>
          <div className="dash-head-actions">
            <Link to="/profile" className="btn btn-secondary">
              <UserRound size={17} aria-hidden="true" />
              Kompaniya profili
            </Link>
            <Link to="/employer/jobs/new" className="btn btn-primary">
              <Plus size={18} aria-hidden="true" />
              Yangi e'lon joylash
            </Link>
          </div>
        </div>

        <div className="dash-stats dash-stats-4">
          {statCards.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="dash-stat card">
              <span className={`dash-stat-icon dash-stat-${tone}`} aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <strong>{loading ? "—" : formatNumber(value)}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="section-head emp-list-head">
          <div>
            <h2>E'lonlaringiz</h2>
            <p>Har bir e'lon uchun kelgan arizalarni ko'rib chiqing va nomzodlarga javob bering.</p>
          </div>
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
        ) : loading ? (
          <div className="emp-job-list">
            <JobRowSkeleton />
            <JobRowSkeleton />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="Hali e'loningiz yo'q"
            text="Birinchi ish e'loningizni joylang — u darhol saytda paydo bo'ladi va nomzodlar ariza yubora boshlaydi."
            action={
              <Link to="/employer/jobs/new" className="btn btn-primary">
                <Plus size={17} aria-hidden="true" />
                Birinchi e'lonni joylash
              </Link>
            }
          />
        ) : (
          <div className="emp-job-list">
            {items.map((job) => {
              const isActive = job.status === "active";
              const hasNew = job.newApplicationsCount > 0;
              return (
                <article key={job.id} className={`emp-job card${isActive ? "" : " emp-job-closed"}`}>
                  <div className="emp-job-main">
                    <div className="emp-job-top">
                      <CompanyLogo name={job.companyName} size={50} />
                      <div className="emp-job-info">
                        <h3>
                          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                        </h3>
                        <p>
                          {job.category} <span aria-hidden="true">·</span> {job.location}{" "}
                          <span aria-hidden="true">·</span> {job.employmentType}
                        </p>
                      </div>
                      <span className={`badge ${isActive ? "badge-green" : "badge-gray"}`}>
                        {isActive ? "Faol" : "Yopilgan"}
                      </span>
                    </div>
                    <div className="emp-job-meta">
                      <span className="chip">
                        <Wallet size={14} aria-hidden="true" />
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </span>
                      <span className="chip">
                        <Clock size={14} aria-hidden="true" />
                        {formatDate(job.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="emp-job-side">
                    <Link
                      to={`/employer/jobs/${job.id}/applications`}
                      className={`emp-applicants${hasNew ? " has-new" : ""}`}
                    >
                      <span className="emp-applicants-num">{job.applicationsCount}</span>
                      <span className="emp-applicants-text">
                        <strong>Arizalar</strong>
                        <small>
                          {job.applicationsCount === 0
                            ? "Hozircha ariza yo'q"
                            : hasNew
                              ? `${job.newApplicationsCount} ta yangi ariza`
                              : "Barchasi ko'rib chiqilgan"}
                        </small>
                      </span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>

                    <div className="emp-job-actions">
                      <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-secondary btn-sm">
                        <Pencil size={15} aria-hidden="true" />
                        Tahrirlash
                      </Link>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => toggleStatus(job)}
                        disabled={busyId === job.id}
                      >
                        {busyId === job.id ? (
                          <Spinner size={15} />
                        ) : isActive ? (
                          <EyeOff size={15} aria-hidden="true" />
                        ) : (
                          <RotateCcw size={15} aria-hidden="true" />
                        )}
                        {isActive ? "Yopish" : "Qayta ochish"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteTarget(job)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        O'chirish
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="E'lonni o'chirishni tasdiqlang"
        size="sm"
      >
        <p className="modal-text">
          «<strong>{deleteTarget?.title}</strong>» e'loni va unga tegishli barcha arizalar butunlay o'chirib
          tashlanadi. Bu amalni ortga qaytarib bo'lmaydi.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
          >
            Bekor qilish
          </button>
          <button type="button" className="btn btn-danger-solid" onClick={confirmDelete} disabled={deleting}>
            {deleting ? <Spinner size={16} /> : <Trash2 size={16} aria-hidden="true" />}
            Ha, o'chirish
          </button>
        </div>
      </Modal>
    </div>
  );
}
