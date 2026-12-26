import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Gift,
  Globe,
  GraduationCap,
  MapPin,
  Pencil,
  Send,
  Share2,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import Modal from "../components/Modal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { CompanyLogo, Field, Notice, PageLoader, Spinner, StatusBadge } from "../components/ui.jsx";
import { ApiError, api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { STATUS_META } from "../lib/catalog.js";
import { formatDate, formatSalary, splitParagraphs, timeAgo, toLines } from "../lib/format.js";
import { useToast } from "../lib/toast.jsx";

function prettyUrl(url) {
  return String(url || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
}

export default function JobDetail() {
  const { id } = useParams();
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [saveBusy, setSaveBusy] = useState(false);

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applyError, setApplyError] = useState("");
  const [applyFieldError, setApplyFieldError] = useState("");
  const [applyBusy, setApplyBusy] = useState(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const result = await api(`/jobs/${id}`);
        setData(result);
        setNotFound(false);
        setLoadError("");
      } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
          setNotFound(true);
          setData(null);
        } else {
          setLoadError(error.message || "E'lonni yuklab bo'lmadi.");
        }
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  // Boshqa e'longa o'tilganda eski ma'lumotlar ko'rinib qolmasligi uchun holatni tozalaymiz.
  useEffect(() => {
    setData(null);
    setLoading(true);
    setNotFound(false);
    setLoadError("");
    setApplyOpen(false);
    setCoverLetter("");
  }, [id]);

  // Foydalanuvchi holati (kirish/chiqish) o'zgarganda ham e'lon qayta yuklanadi —
  // saqlanganlik, ariza holati va egalik to'g'ri ko'rinishi uchun.
  useEffect(() => {
    if (!ready) return;
    load();
  }, [ready, load, user?.id, user?.role, reloadKey]);

  useEffect(() => {
    if (data?.job) {
      document.title = `${data.job.title} — ${data.job.companyName || "Ish o'rinlari"} | IshBor`;
    } else if (!loading) {
      document.title = "E'lon topilmadi — IshBor";
    }
  }, [data?.job, loading]);

  if (!ready || (loading && !data)) {
    return <PageLoader label="E'lon yuklanmoqda..." />;
  }

  if (notFound) {
    return (
      <div className="container state-page">
        <EmptyState
          icon={FileText}
          title="E'lon topilmadi"
          text="Bu e'lon o'chirilgan yoki manzil noto'g'ri bo'lishi mumkin. Boshqa ish o'rinlarini ko'rib chiqing."
          action={
            <Link to="/jobs" className="btn btn-primary">
              Barcha ish o'rinlarini ko'rish
            </Link>
          }
        />
      </div>
    );
  }

  if (loadError && !data) {
    return (
      <div className="container state-page">
        <Notice
          type="error"
          title="E'lonni yuklab bo'lmadi"
          action={
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
              Qayta urinish
            </button>
          }
        >
          {loadError}
        </Notice>
      </div>
    );
  }

  if (!data) return null;

  const { job, employer, isSaved, application, isOwner, similar } = data;
  const closed = job.status === "closed";
  const requirements = toLines(job.requirements);
  const benefits = toLines(job.benefits);
  const paragraphs = splitParagraphs(job.description);
  const appMeta = application ? STATUS_META[application.status] : null;

  function requireSeekerForApply() {
    if (!user) {
      toast.info("Ariza yuborish uchun avval tizimga kiring.");
      navigate("/login", { state: { from: location.pathname } });
      return false;
    }
    if (user.role !== "seeker") {
      toast.info("Ariza yuborish faqat ish qidiruvchi hisobi uchun mavjud.");
      return false;
    }
    return true;
  }

  function openApplyModal() {
    if (closed) {
      toast.info("Bu e'lon yopilgan — ariza qabul qilinmaydi.");
      return;
    }
    if (application) {
      toast.info("Siz bu ish o'riniga allaqachon ariza yuborgansiz.");
      return;
    }
    if (!requireSeekerForApply()) return;
    setApplyError("");
    setApplyFieldError("");
    setApplyOpen(true);
  }

  function closeApplyModal() {
    if (applyBusy) return;
    setApplyOpen(false);
    setApplyError("");
    setApplyFieldError("");
  }

  async function handleSave() {
    if (!user) {
      toast.info("E'lonni saqlash uchun avval tizimga kiring.");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    if (user.role !== "seeker") {
      toast.info("Saqlash funksiyasi ish qidiruvchilar uchun mo'ljallangan.");
      return;
    }
    if (saveBusy) return;
    setSaveBusy(true);
    try {
      const result = await api(`/jobs/${id}/save`, { method: "POST" });
      setData((prev) => (prev ? { ...prev, isSaved: result.saved } : prev));
      toast.success(result.message || (result.saved ? "E'lon saqlandi." : "Saqlanganlardan olib tashlandi."));
    } catch (error) {
      toast.error(error.message || "Amalni bajarib bo'lmadi.");
    } finally {
      setSaveBusy(false);
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("E'lon havolasi nusxalandi.");
    } catch {
      toast.info("Havolani brauzer manzil satridan nusxalab olishingiz mumkin.");
    }
  }

  function fillTemplate() {
    const skills = String(user?.skills || "")
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
    const parts = ["Assalomu alaykum!"];
    parts.push(`Men «${job.title}» lavozimiga katta qiziqish bilan ariza topshiryapman.`);
    if (user?.bio && user.bio.trim()) parts.push(user.bio.trim());
    if (skills.length > 0) parts.push(`Ko'nikmalarim: ${skills.join(", ")}.`);
    parts.push(
      "Ishonchim komilki, tajribam va ko'nikmalarim ushbu lavozim talablariga mos keladi. Jamoangizda samarali ishlashga tayyorman. Javobingiz uchun oldindan rahmat!"
    );
    const text = parts.join("\n\n").slice(0, 2000);
    setCoverLetter(text);
    setApplyFieldError("");
  }

  async function submitApply(event) {
    event.preventDefault();
    if (applyBusy) return;
    const text = coverLetter.trim();
    if (text.length < 20) {
      setApplyFieldError("Iltimos, kamida 20 ta belgidan iborat qisqa xat yozing.");
      return;
    }
    if (text.length > 2000) {
      setApplyFieldError("Xat 2000 ta belgidan oshmasligi kerak.");
      return;
    }
    setApplyError("");
    setApplyFieldError("");
    setApplyBusy(true);
    try {
      const result = await api(`/jobs/${id}/apply`, { method: "POST", body: { coverLetter: text } });
      toast.success(result.message || "Arizangiz muvaffaqiyatli yuborildi!");
      setApplyOpen(false);
      setCoverLetter("");
      await load({ silent: true });
    } catch (error) {
      if (error instanceof ApiError && error.fields?.coverLetter) {
        setApplyFieldError(error.fields.coverLetter);
      } else {
        setApplyError(error.message || "Arizani yuborib bo'lmadi. Qayta urinib ko'ring.");
      }
      if (error instanceof ApiError && error.status === 409) {
        load({ silent: true });
      }
    } finally {
      setApplyBusy(false);
    }
  }

  const saveButton = (
    <button
      type="button"
      className={`btn btn-secondary job-save-btn${isSaved ? " is-saved" : ""}`}
      onClick={handleSave}
      disabled={saveBusy}
      aria-pressed={isSaved}
    >
      {saveBusy ? (
        <Spinner size={17} />
      ) : (
        <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
      )}
      {isSaved ? "Saqlangan" : "Saqlash"}
    </button>
  );

  return (
    <div className="job-detail-page">
      <div className="job-detail-top">
        <div className="container">
          <nav className="breadcrumb" aria-label="Navigatsiya">
            <Link to="/">Bosh sahifa</Link>
            <span aria-hidden="true">/</span>
            <Link to="/jobs">Ish o'rinlari</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{job.title}</span>
          </nav>

          <div className="job-head card">
            <div className="job-head-row">
              <div className="job-head-main">
                <CompanyLogo name={job.companyName} size={68} />
                <div className="job-head-titles">
                  <div className="job-head-badges">
                    <span className="badge badge-blue">{job.category}</span>
                    {closed ? (
                      <span className="badge badge-gray">Yopilgan</span>
                    ) : (
                      <span className="badge badge-green">Faol e'lon</span>
                    )}
                  </div>
                  <h1>{job.title}</h1>
                  <div className="job-head-meta">
                    <span>
                      <Building2 size={16} aria-hidden="true" />
                      {job.companyName || "Kompaniya"}
                    </span>
                    <span>
                      <MapPin size={16} aria-hidden="true" />
                      {job.location}
                    </span>
                    <span>
                      <Clock size={16} aria-hidden="true" />
                      {timeAgo(job.createdAt)} e'lon qilingan
                    </span>
                  </div>
                </div>
              </div>

              <div className="job-head-side">
                {isOwner ? (
                  <>
                    <Link to={`/employer/jobs/${job.id}/applications`} className="btn btn-primary">
                      <Users size={17} aria-hidden="true" />
                      Arizalarni ko'rish
                    </Link>
                    <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-secondary">
                      <Pencil size={16} aria-hidden="true" />
                      Tahrirlash
                    </Link>
                  </>
                ) : user?.role === "seeker" && application ? null : user?.role === "seeker" ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={openApplyModal}
                      disabled={closed}
                      title={closed ? "E'lon yopilgan" : undefined}
                    >
                      <Send size={17} aria-hidden="true" />
                      {closed ? "Arizalar qabul qilinmaydi" : "Ariza yuborish"}
                    </button>
                    {saveButton}
                  </>
                ) : user?.role === "seeker" || !user ? (
                  <>
                    <button type="button" className="btn btn-primary" onClick={openApplyModal} disabled={closed}>
                      <Send size={17} aria-hidden="true" />
                      {closed ? "Arizalar qabul qilinmaydi" : "Ariza yuborish"}
                    </button>
                    {saveButton}
                  </>
                ) : null}

                <button
                  type="button"
                  className="icon-btn job-share-btn"
                  onClick={handleShare}
                  aria-label="E'lon havolasini nusxalash"
                  title="Havolani nusxalash"
                >
                  <Share2 size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {user?.role === "seeker" && application && appMeta && (
              <div className={`applied-box applied-${application.status}`}>
                <div className="applied-main">
                  <span className="applied-icon" aria-hidden="true">
                    <CheckCircle2 size={22} />
                  </span>
                  <div className="applied-text">
                    <div className="applied-title">
                      <strong>Ariza yuborilgan</strong>
                      <StatusBadge status={application.status} />
                    </div>
                    <p>
                      {appMeta.hint} Yuborilgan sana: {formatDate(application.createdAt)}.
                    </p>
                  </div>
                </div>
                <Link to="/dashboard" className="btn btn-secondary btn-sm">
                  Arizalarimni ko'rish
                </Link>
              </div>
            )}

            <div className="job-head-facts">
              <div className="job-fact job-fact-salary">
                <span className="job-fact-icon job-fact-icon-indigo" aria-hidden="true">
                  <Wallet size={20} />
                </span>
                <div>
                  <small>Oylik maosh</small>
                  <strong>{formatSalary(job.salaryMin, job.salaryMax)}</strong>
                </div>
              </div>
              <div className="job-fact">
                <span className="job-fact-icon job-fact-icon-amber" aria-hidden="true">
                  <GraduationCap size={20} />
                </span>
                <div>
                  <small>Tajriba</small>
                  <strong>{job.experienceLevel}</strong>
                </div>
              </div>
              <div className="job-fact">
                <span className="job-fact-icon job-fact-icon-teal" aria-hidden="true">
                  <Briefcase size={20} />
                </span>
                <div>
                  <small>Bandlik turi</small>
                  <strong>{job.employmentType}</strong>
                </div>
              </div>
              <div className="job-fact">
                <span className="job-fact-icon job-fact-icon-violet" aria-hidden="true">
                  <MapPin size={20} />
                </span>
                <div>
                  <small>Hudud</small>
                  <strong>{job.location}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container job-detail-layout">
        <div className="job-detail-main">
          {closed && (
            <Notice type="warning" icon={AlertTriangle} title="Bu e'lon yopilgan">
              Ish beruvchi bu lavozim bo'yicha arizalarni qabul qilishni yakunladi. Boshqa o'xshash ish
              o'rinlarini ko'rib chiqing.
            </Notice>
          )}

          <section className="card job-section">
            <h2>Ish haqida</h2>
            <div className="job-prose">
              {paragraphs.length > 0 ? (
                paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              ) : (
                <p>{job.description}</p>
              )}
            </div>
          </section>

          {requirements.length > 0 && (
            <section className="card job-section">
              <h2>Talablar</h2>
              <ul className="job-list job-list-check">
                {requirements.map((line, index) => (
                  <li key={index}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {benefits.length > 0 && (
            <section className="card job-section">
              <h2>Biz taklif qilamiz</h2>
              <ul className="job-list job-list-gift">
                {benefits.map((line, index) => (
                  <li key={index}>
                    <Gift size={18} aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="job-detail-foot card">
            <div>
              <strong>Bu lavozim sizga mos keldimi?</strong>
              <p>
                {closed
                  ? "E'lon yopilgan, lekin boshqa mos ish o'rinlari ham bor."
                  : "Hoziroq ariza yuboring — ish beruvchi tez orada javob beradi."}
              </p>
            </div>
            {isOwner ? (
              <Link to={`/employer/jobs/${job.id}/applications`} className="btn btn-primary">
                <Users size={17} aria-hidden="true" />
                Arizalarni ko'rish
              </Link>
            ) : user?.role === "employer" ? (
              <Link to="/employer" className="btn btn-secondary">
                Kabinetga qaytish
              </Link>
            ) : application ? (
              <Link to="/dashboard" className="btn btn-secondary">
                Arizalarimni ko'rish
              </Link>
            ) : (
              <button type="button" className="btn btn-primary" onClick={openApplyModal} disabled={closed}>
                <Send size={17} aria-hidden="true" />
                {closed ? "E'lon yopilgan" : "Ariza yuborish"}
              </button>
            )}
          </div>
        </div>

        <aside className="job-detail-aside">
          <section className="card company-card">
            <h2>Kompaniya haqida</h2>
            <div className="company-card-head">
              <CompanyLogo name={job.companyName} size={52} />
              <div>
                <strong>{job.companyName || "Kompaniya"}</strong>
                {employer.companySize && <span>{employer.companySize}</span>}
              </div>
            </div>
            {employer.companyDescription && <p className="company-desc">{employer.companyDescription}</p>}
            <ul className="company-facts">
              {(employer.location || job.location) && (
                <li>
                  <MapPin size={16} aria-hidden="true" />
                  <span>{employer.location || job.location}</span>
                </li>
              )}
              {employer.companySize && (
                <li>
                  <Users size={16} aria-hidden="true" />
                  <span>{employer.companySize}</span>
                </li>
              )}
              {employer.companyWebsite && (
                <li>
                  <Globe size={16} aria-hidden="true" />
                  <a href={employer.companyWebsite} target="_blank" rel="noopener noreferrer">
                    {prettyUrl(employer.companyWebsite)}
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </li>
              )}
            </ul>
            <Link
              to={`/jobs?search=${encodeURIComponent(job.companyName || "")}`}
              className="btn btn-secondary btn-sm btn-block"
            >
              Kompaniyaning boshqa e'lonlari
            </Link>
          </section>

          {similar.length > 0 && (
            <section className="card similar-card">
              <h2>O'xshash ish o'rinlari</h2>
              <div className="similar-list">
                {similar.map((item) => (
                  <Link key={item.id} to={`/jobs/${item.id}`} className="similar-item">
                    <CompanyLogo name={item.companyName} size={42} />
                    <span className="similar-info">
                      <strong>{item.title}</strong>
                      <small>
                        {item.companyName} · {item.location}
                      </small>
                      <em>{formatSalary(item.salaryMin, item.salaryMax)}</em>
                    </span>
                  </Link>
                ))}
              </div>
              <Link to="/jobs" className="text-link similar-more">
                Barcha ish o'rinlarini ko'rish
              </Link>
            </section>
          )}

          <section className="job-tip card">
            <span className="job-tip-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>Ariza uchun maslahat</strong>
              <p>
                Qisqa xatda tajribangizni va aynan shu lavozimga nega mos ekaningizni aniq yozing — bu
                ish beruvchining e'tiborini oshiradi.
              </p>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={applyOpen}
        onClose={closeApplyModal}
        title="Ariza yuborish"
        subtitle={`${job.title} · ${job.companyName}`}
        size="lg"
      >
        <form onSubmit={submitApply} noValidate>
          {applyError && (
            <Notice type="error" className="auth-alert">
              {applyError}
            </Notice>
          )}

          <div className="apply-recap">
            <CompanyLogo name={job.companyName} size={44} />
            <div>
              <strong>{job.title}</strong>
              <span>
                {job.companyName} · {job.location} · {formatSalary(job.salaryMin, job.salaryMax)}
              </span>
            </div>
          </div>

          <Field
            label="Ish beruvchiga qisqa xat"
            htmlFor="cover-letter"
            error={applyFieldError}
            hint="Kamida 20 ta belgi. Nega aynan siz bu lavozimga mos ekaningizni qisqacha yozing."
            required
          >
            <textarea
              id="cover-letter"
              name="coverLetter"
              className={`textarea${applyFieldError ? " has-error" : ""}`}
              rows={8}
              maxLength={2000}
              value={coverLetter}
              onChange={(event) => {
                setCoverLetter(event.target.value);
                if (applyFieldError) setApplyFieldError("");
              }}
              placeholder="Assalomu alaykum! Ushbu lavozimga qiziqish bildiryapman..."
              aria-invalid={Boolean(applyFieldError) || undefined}
              aria-describedby={applyFieldError ? "cover-letter-error" : "cover-letter-hint"}
              data-autofocus
            />
          </Field>

          <div className="apply-meta-row">
            <button type="button" className="text-btn" onClick={fillTemplate}>
              <Sparkles size={15} aria-hidden="true" />
              Namuna matnni qo'yish
            </button>
            <span className={`char-count${coverLetter.length > 2000 ? " is-over" : ""}`}>
              {coverLetter.length} / 2000 belgi
            </span>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={closeApplyModal} disabled={applyBusy}>
              Bekor qilish
            </button>
            <button type="submit" className="btn btn-primary" disabled={applyBusy}>
              {applyBusy ? (
                <>
                  <Spinner size={17} /> Yuborilmoqda...
                </>
              ) : (
                <>
                  <Send size={17} aria-hidden="true" /> Arizani yuborish
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
