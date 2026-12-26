import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Lightbulb,
  Send,
  Wallet,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import { CompanyLogo, Field, Notice, PageLoader, Spinner } from "../components/ui.jsx";
import {
  CATEGORIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  LOCATIONS,
  SALARY_LIMITS,
} from "../../../shared/constants.js";
import { ApiError, api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { formatSalary, toMillions } from "../lib/format.js";
import { useToast } from "../lib/toast.jsx";

const EMPTY_FORM = {
  title: "",
  category: "",
  location: "",
  employmentType: "",
  experienceLevel: "",
  salaryMin: "",
  salaryMax: "",
  description: "",
  requirements: "",
  benefits: "",
};

/** "5" yoki "4.5" (mln so'm) -> { ok, value } (so'mda, butun son). */
function parseSalaryMillions(raw) {
  const text = String(raw ?? "").trim().replace(",", ".");
  if (text === "") return { ok: true, value: null };
  const number = Number(text);
  if (!Number.isFinite(number) || number <= 0) return { ok: false, value: Number.NaN };
  const value = Math.round(number * 1_000_000);
  if (value < SALARY_LIMITS.MIN || value > SALARY_LIMITS.MAX) {
    return { ok: false, value: Number.NaN };
  }
  return { ok: true, value };
}

function scrollToFirstError() {
  window.setTimeout(() => {
    const element = document.querySelector(".field-invalid");
    if (element) element.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 60);
}

export default function JobForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [notOwner, setNotOwner] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    document.title = isEdit ? "E'lonni tahrirlash — IshBor" : "Yangi e'lon joylash — IshBor";
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) {
      setForm(EMPTY_FORM);
      setErrors({});
      setFormError("");
      setLoading(false);
      return undefined;
    }

    let alive = true;
    setLoading(true);
    setLoadError("");
    setNotFound(false);
    setNotOwner(false);

    api(`/jobs/${id}`)
      .then((data) => {
        if (!alive) return;
        if (!data.isOwner) {
          setNotOwner(true);
          return;
        }
        const job = data.job;
        setForm({
          title: job.title || "",
          category: job.category || "",
          location: job.location || "",
          employmentType: job.employmentType || "",
          experienceLevel: job.experienceLevel || "",
          salaryMin: toMillions(job.salaryMin),
          salaryMax: toMillions(job.salaryMax),
          description: job.description || "",
          requirements: job.requirements || "",
          benefits: job.benefits || "",
        });
        setErrors({});
        setFormError("");
      })
      .catch((error) => {
        if (!alive) return;
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
          setNotFound(true);
        } else {
          setLoadError(error.message || "E'lonni yuklab bo'lmadi.");
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [isEdit, id, reloadKey]);

  const previewSalary = useMemo(() => {
    const min = parseSalaryMillions(form.salaryMin);
    const max = parseSalaryMillions(form.salaryMax);
    return formatSalary(min.ok ? min.value : null, max.ok ? max.value : null);
  }, [form.salaryMin, form.salaryMax]);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (formError) setFormError("");
  }

  const noCompany = !user?.companyName;

  function validate() {
    const nextErrors = {};

    const title = form.title.trim().replace(/\s+/g, " ");
    if (title.length < 5 || title.length > 100) {
      nextErrors.title = "Lavozim nomi 5 tadan 100 tagacha belgidan iborat bo'lishi kerak.";
    }
    if (!CATEGORIES.includes(form.category)) {
      nextErrors.category = "Yo'nalishni ro'yxatdan tanlang.";
    }
    if (!LOCATIONS.includes(form.location)) {
      nextErrors.location = "Hududni ro'yxatdan tanlang.";
    }
    if (!EMPLOYMENT_TYPES.includes(form.employmentType)) {
      nextErrors.employmentType = "Bandlik turini ro'yxatdan tanlang.";
    }
    if (!EXPERIENCE_LEVELS.includes(form.experienceLevel)) {
      nextErrors.experienceLevel = "Tajriba darajasini ro'yxatdan tanlang.";
    }

    const salaryMin = parseSalaryMillions(form.salaryMin);
    const salaryMax = parseSalaryMillions(form.salaryMax);
    if (!salaryMin.ok) {
      nextErrors.salaryMin = "Maoshni to'g'ri kiriting (mln so'mda, masalan: 5 yoki 4.5).";
    }
    if (!salaryMax.ok) {
      nextErrors.salaryMax = "Maoshni to'g'ri kiriting (mln so'mda, masalan: 8 yoki 7.5).";
    }
    if (salaryMin.ok && salaryMax.ok && salaryMin.value !== null && salaryMax.value !== null) {
      if (salaryMin.value > salaryMax.value) {
        nextErrors.salaryMax = "Eng yuqori maosh eng kam maoshdan kam bo'lmasligi kerak.";
      }
    }

    const description = form.description.trim();
    if (description.length < 30 || description.length > 5000) {
      nextErrors.description = "Ish tavsifi kamida 30 ta, ko'pi bilan 5000 ta belgidan iborat bo'lishi kerak.";
    }
    const requirements = form.requirements.trim();
    if (requirements.length > 3000) {
      nextErrors.requirements = "Talablar 3000 ta belgidan oshmasligi kerak.";
    }
    const benefits = form.benefits.trim();
    if (benefits.length > 3000) {
      nextErrors.benefits = "Imtiyozlar 3000 ta belgidan oshmasligi kerak.";
    }

    return { nextErrors, salaryMin, salaryMax, title, description, requirements, benefits };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || noCompany) return;

    const { nextErrors, salaryMin, salaryMax, title, description, requirements, benefits } = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      scrollToFirstError();
      return;
    }

    setErrors({});
    setFormError("");
    setBusy(true);

    const payload = {
      title,
      category: form.category,
      location: form.location,
      employmentType: form.employmentType,
      experienceLevel: form.experienceLevel,
      salaryMin: salaryMin.value,
      salaryMax: salaryMax.value,
      description,
      requirements,
      benefits,
    };

    try {
      const result = isEdit
        ? await api(`/jobs/${id}`, { method: "PUT", body: payload })
        : await api("/jobs", { method: "POST", body: payload });
      toast.success(
        result.message || (isEdit ? "E'lon muvaffaqiyatli yangilandi." : "E'lon muvaffaqiyatli joylashtirildi.")
      );
      navigate("/employer");
    } catch (error) {
      setBusy(false);
      if (error instanceof ApiError) {
        const hasFields = error.fields && Object.keys(error.fields).length > 0;
        if (hasFields) {
          setErrors(error.fields);
          scrollToFirstError();
        }
        if (!hasFields || error.status >= 500) {
          setFormError(error.message || "E'lonni saqlab bo'lmadi.");
        }
      } else {
        setFormError("Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
      }
    }
  }

  if (isEdit && loading) {
    return <PageLoader label="E'lon yuklanmoqda..." />;
  }

  if (isEdit && notFound) {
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

  if (isEdit && notOwner) {
    return (
      <div className="container state-page">
        <EmptyState
          icon={AlertCircle}
          title="Ruxsat yo'q"
          text="Bu e'lon sizning kompaniyangizga tegishli emas, shuning uchun uni tahrirlay olmaysiz."
          action={
            <Link to="/employer" className="btn btn-primary">
              O'z kabinetimga qaytish
            </Link>
          }
        />
      </div>
    );
  }

  if (isEdit && loadError) {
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

  return (
    <div className="form-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Navigatsiya">
          <Link to="/employer">Ish beruvchi kabineti</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{isEdit ? "E'lonni tahrirlash" : "Yangi e'lon"}</span>
        </nav>

        <div className="page-head">
          <h1>{isEdit ? "E'lonni tahrirlash" : "Yangi ish e'loni joylash"}</h1>
          <p>
            {isEdit
              ? "Ma'lumotlarni yangilab, o'zgarishlarni saqlang. E'lon darhol saytda yangilanadi."
              : "Lavozim haqidagi ma'lumotlarni to'ldiring — e'lon darhol saytda paydo bo'ladi va nomzodlar ariza yubora boshlaydi."}
          </p>
        </div>

        <form className="job-form-layout" onSubmit={handleSubmit} noValidate>
          <div className="job-form-main">
            <section className="card form-card">
              <div className="form-card-head">
                <span className="form-step">1</span>
                <div>
                  <h2>Asosiy ma'lumotlar</h2>
                  <p>Lavozim nomi, yo'nalishi va ish sharoitlari.</p>
                </div>
              </div>

              <Field
                label="Lavozim nomi"
                htmlFor="job-title"
                error={errors.title}
                hint={`${form.title.length}/100 belgi. Masalan: «Frontend dasturchi (React)» yoki «Sotuv menejeri».`}
                required
              >
                <input
                  id="job-title"
                  name="title"
                  type="text"
                  className={`input${errors.title ? " has-error" : ""}`}
                  placeholder="Masalan: Frontend dasturchi (React)"
                  value={form.title}
                  onChange={(event) => setField("title", event.target.value)}
                  maxLength={100}
                  aria-invalid={Boolean(errors.title) || undefined}
                  aria-describedby={errors.title ? "job-title-error" : "job-title-hint"}
                />
              </Field>

              <div className="form-grid">
                <Field label="Yo'nalish" htmlFor="job-category" error={errors.category} required>
                  <select
                    id="job-category"
                    name="category"
                    className={`select${errors.category ? " has-error" : ""}`}
                    value={form.category}
                    onChange={(event) => setField("category", event.target.value)}
                    aria-invalid={Boolean(errors.category) || undefined}
                  >
                    <option value="" disabled>
                      Yo'nalishni tanlang
                    </option>
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Hudud" htmlFor="job-location" error={errors.location} required>
                  <select
                    id="job-location"
                    name="location"
                    className={`select${errors.location ? " has-error" : ""}`}
                    value={form.location}
                    onChange={(event) => setField("location", event.target.value)}
                    aria-invalid={Boolean(errors.location) || undefined}
                  >
                    <option value="" disabled>
                      Hududni tanlang
                    </option>
                    {LOCATIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Bandlik turi" htmlFor="job-employment-type" error={errors.employmentType} required>
                  <select
                    id="job-employment-type"
                    name="employmentType"
                    className={`select${errors.employmentType ? " has-error" : ""}`}
                    value={form.employmentType}
                    onChange={(event) => setField("employmentType", event.target.value)}
                    aria-invalid={Boolean(errors.employmentType) || undefined}
                  >
                    <option value="" disabled>
                      Bandlik turini tanlang
                    </option>
                    {EMPLOYMENT_TYPES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Tajriba darajasi" htmlFor="job-experience" error={errors.experienceLevel} required>
                  <select
                    id="job-experience"
                    name="experienceLevel"
                    className={`select${errors.experienceLevel ? " has-error" : ""}`}
                    value={form.experienceLevel}
                    onChange={(event) => setField("experienceLevel", event.target.value)}
                    aria-invalid={Boolean(errors.experienceLevel) || undefined}
                  >
                    <option value="" disabled>
                      Tajriba darajasini tanlang
                    </option>
                    {EXPERIENCE_LEVELS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>

            <section className="card form-card">
              <div className="form-card-head">
                <span className="form-step">2</span>
                <div>
                  <h2>Oylik maosh</h2>
                  <p>Ixtiyoriy — bo'sh qoldirsangiz, «Kelishilgan holda» deb ko'rsatiladi.</p>
                </div>
              </div>

              <div className="form-grid">
                <Field
                  label="Eng kam maosh"
                  htmlFor="job-salary-min"
                  error={errors.salaryMin}
                  hint="Mln so'mda kiriting, masalan: 5 yoki 4.5"
                >
                  <div className="input-suffix-wrap">
                    <input
                      id="job-salary-min"
                      name="salaryMin"
                      type="number"
                      min="0"
                      step="0.1"
                      inputMode="decimal"
                      className={`input has-suffix${errors.salaryMin ? " has-error" : ""}`}
                      placeholder="Masalan: 5"
                      value={form.salaryMin}
                      onChange={(event) => setField("salaryMin", event.target.value)}
                      aria-invalid={Boolean(errors.salaryMin) || undefined}
                    />
                    <span className="input-suffix">mln so'm</span>
                  </div>
                </Field>

                <Field
                  label="Eng yuqori maosh"
                  htmlFor="job-salary-max"
                  error={errors.salaryMax}
                  hint="Mln so'mda kiriting, masalan: 8 yoki 7.5"
                >
                  <div className="input-suffix-wrap">
                    <input
                      id="job-salary-max"
                      name="salaryMax"
                      type="number"
                      min="0"
                      step="0.1"
                      inputMode="decimal"
                      className={`input has-suffix${errors.salaryMax ? " has-error" : ""}`}
                      placeholder="Masalan: 8"
                      value={form.salaryMax}
                      onChange={(event) => setField("salaryMax", event.target.value)}
                      aria-invalid={Boolean(errors.salaryMax) || undefined}
                    />
                    <span className="input-suffix">mln so'm</span>
                  </div>
                </Field>
              </div>

              <p className="salary-preview">
                <Wallet size={16} aria-hidden="true" />
                Saytda ko'rinishi: <strong>{previewSalary}</strong>
              </p>
            </section>

            <section className="card form-card">
              <div className="form-card-head">
                <span className="form-step">3</span>
                <div>
                  <h2>Ish tavsifi</h2>
                  <p>Vazifalar, talablar va imtiyozlarni batafsil yozing.</p>
                </div>
              </div>

              <Field
                label="Ish haqida batafsil"
                htmlFor="job-description"
                error={errors.description}
                hint={`${form.description.length}/5000 belgi. Kamida 30 ta belgi. Vazifalar, jamoa va ish sharoitlari haqida yozing.`}
                required
              >
                <textarea
                  id="job-description"
                  name="description"
                  className={`textarea${errors.description ? " has-error" : ""}`}
                  rows={8}
                  maxLength={5000}
                  placeholder="Masalan: Biz jamoamizga React bilan ishlaydigan frontend dasturchi izlayapmiz. Siz yangi mahsulot interfeyslarini yaratasiz, dizayner va backend dasturchilar bilan birga ishlaysiz..."
                  value={form.description}
                  onChange={(event) => setField("description", event.target.value)}
                  aria-invalid={Boolean(errors.description) || undefined}
                  aria-describedby={errors.description ? "job-description-error" : "job-description-hint"}
                />
              </Field>

              <Field
                label="Talablar"
                htmlFor="job-requirements"
                error={errors.requirements}
                hint="Ixtiyoriy. Har bir talabni yangi qatordan yozing (3000 belgigacha)."
              >
                <textarea
                  id="job-requirements"
                  name="requirements"
                  className={`textarea${errors.requirements ? " has-error" : ""}`}
                  rows={5}
                  maxLength={3000}
                  placeholder={"React va JavaScript bo'yicha tajriba\nGit bilan ishlash ko'nikmasi\nJamoada ishlash qobiliyati"}
                  value={form.requirements}
                  onChange={(event) => setField("requirements", event.target.value)}
                  aria-invalid={Boolean(errors.requirements) || undefined}
                />
              </Field>

              <Field
                label="Biz taklif qilamiz (imtiyozlar)"
                htmlFor="job-benefits"
                error={errors.benefits}
                hint="Ixtiyoriy. Har bir imtiyozni yangi qatordan yozing (3000 belgigacha)."
              >
                <textarea
                  id="job-benefits"
                  name="benefits"
                  className={`textarea${errors.benefits ? " has-error" : ""}`}
                  rows={5}
                  maxLength={3000}
                  placeholder={"Raqobatbardosh maosh\nSog'liq sug'urtasi\nMasofadan ishlash imkoniyati"}
                  value={form.benefits}
                  onChange={(event) => setField("benefits", event.target.value)}
                  aria-invalid={Boolean(errors.benefits) || undefined}
                />
              </Field>
            </section>

            {formError && <Notice type="error">{formError}</Notice>}

            <div className="form-actions">
              <Link to="/employer" className="btn btn-secondary btn-lg">
                Bekor qilish
              </Link>
              <button type="submit" className="btn btn-primary btn-lg" disabled={busy || noCompany}>
                {busy ? (
                  <>
                    <Spinner size={18} /> Saqlanmoqda...
                  </>
                ) : (
                  <>
                    <Send size={17} aria-hidden="true" />
                    {isEdit ? "O'zgarishlarni saqlash" : "E'lonni joylash"}
                  </>
                )}
              </button>
            </div>
          </div>

          <aside className="job-form-aside">
            {noCompany && (
              <Notice
                type="warning"
                title="Kompaniya nomi kerak"
                action={
                  <Link to="/profile" className="btn btn-secondary btn-sm">
                    Profilga o'tish
                  </Link>
                }
              >
                E'lon joylashdan oldin profilingizda kompaniya nomini to'ldiring.
              </Notice>
            )}

            <section className="card tips-card">
              <span className="tips-icon" aria-hidden="true">
                <Lightbulb size={19} />
              </span>
              <h3>Yaxshi e'lon siri</h3>
              <ul>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>
                    <strong>Aniq nom bering.</strong> «Dasturchi» emas, «Frontend dasturchi (React)» deb
                    yozing.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>
                    <strong>Maoshni ko'rsating.</strong> Shunda nomzodlar e'lon sizga mos kelishini darhol
                    tushunadi.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>
                    <strong>Talablarni ro'yxat qiling.</strong> Har bir talabni alohida qatordan yozsangiz,
                    o'qish oson bo'ladi.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>
                    <strong>Imtiyozlarni unutmang.</strong> Bepul tushlik, masofadan ishlash yoki sug'urta —
                    bular e'tiborni tortadi.
                  </span>
                </li>
              </ul>
            </section>

            <section className="card preview-card">
              <h3>E'lon qanday ko'rinadi?</h3>
              <div className="preview-job">
                <div className="preview-job-top">
                  <CompanyLogo name={user?.companyName || user?.name || "Kompaniya"} size={40} />
                  <div>
                    <strong>{form.title.trim() || "Lavozim nomi"}</strong>
                    <span>
                      {user?.companyName || "Kompaniya"} · {form.location || "Hudud"}
                    </span>
                  </div>
                </div>
                <div className="preview-chips">
                  <span>{form.employmentType || "Bandlik turi"}</span>
                  <span>{form.experienceLevel || "Tajriba"}</span>
                </div>
                <div className="preview-salary">
                  <Wallet size={15} aria-hidden="true" />
                  {previewSalary}
                </div>
              </div>
              <p className="preview-note">
                Bu taxminiy ko'rinish. E'lon joylangach, u to'liq sahifada chiqadi.
              </p>
            </section>
          </aside>
        </form>
      </div>
    </div>
  );
}
