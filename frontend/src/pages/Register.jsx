import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Check,
  Info,
  Mail,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { Field, Notice, Spinner } from "../components/ui.jsx";
import { checkPassword } from "../../../shared/passwordPolicy.js";
import { ApiError } from "../lib/api.js";
import { homeFor, useAuth } from "../lib/auth.jsx";
import { useToast } from "../lib/toast.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ASIDE_POINTS = {
  seeker: [
    "Sevimli ish o'rinlarini saqlab qo'ying",
    "Bir necha bosishda ariza yuboring",
    "Arizalar holatini kuzatib boring",
  ],
  employer: [
    "E'lonni bir daqiqada joylang",
    "Kelgan arizalarni qulay boshqaring",
    "Nomzodlar bilan to'g'ridan-to'g'ri bog'laning",
  ],
};

export default function Register() {
  const { user, ready, register, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const roleParam = searchParams.get("role") === "employer" ? "employer" : "seeker";
  const [role, setRole] = useState(roleParam);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [switching, setSwitching] = useState(false);

  const pwContext = useMemo(() => ({ name, email }), [name, email]);

  useEffect(() => {
    document.title = "Ro'yxatdan o'tish — IshBor";
  }, []);

  useEffect(() => {
    setRole(roleParam);
  }, [roleParam]);

  function clearError(key) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function handleRoleChange(nextRole) {
    if (busy || nextRole === role) return;
    setRole(nextRole);
    setErrors((prev) => ({ ...prev, role: undefined, companyName: undefined }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    const cleanCompany = companyName.trim().replace(/\s+/g, " ");

    const nextErrors = {};
    if (cleanName.length < 2 || cleanName.length > 60) {
      nextErrors.name = "Ismingizni kiriting (2 tadan 60 tagacha belgi).";
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      nextErrors.email = "To'g'ri email manzil kiriting (masalan: ism@example.uz).";
    }
    if (role === "employer" && (cleanCompany.length < 2 || cleanCompany.length > 80)) {
      nextErrors.companyName = "Kompaniya nomini kiriting (2 tadan 80 tagacha belgi).";
    }
    const passwordCheck = checkPassword(password, { name: cleanName, email: cleanEmail });
    if (!passwordCheck.valid) {
      nextErrors.password = passwordCheck.errors[0] || "Parol talablarga mos emas.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError("");
    setBusy(true);
    try {
      const payload = {
        name: cleanName,
        email: cleanEmail,
        password,
        role,
      };
      if (role === "employer") payload.companyName = cleanCompany;

      const data = await register(payload);
      toast.success(data.message || "Hisobingiz muvaffaqiyatli yaratildi!");
      if (data.user?.role === "employer") {
        toast.info("Endi kompaniya ma'lumotlarini to'ldirib, birinchi e'loningizni joylashingiz mumkin.", 6500);
      }
      navigate(homeFor(data.user), { replace: true });
    } catch (error) {
      setBusy(false);
      if (error instanceof ApiError) {
        if (error.fields && Object.keys(error.fields).length > 0) {
          setErrors(error.fields);
        }
        if (!error.fields || Object.keys(error.fields).length === 0 || error.status >= 500) {
          setFormError(error.message);
        }
      } else {
        setFormError("Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
      }
    }
  }

  async function handleSwitchAccount() {
    setSwitching(true);
    await logout();
    setSwitching(false);
    setPassword("");
    setErrors({});
    setFormError("");
    toast.info("Hisobingizdan chiqdingiz. Endi yangi hisob yaratishingiz mumkin.");
  }

  let content;
  if (!ready) {
    content = (
      <div className="auth-loading" role="status">
        <Spinner size={24} /> Yuklanmoqda...
      </div>
    );
  } else if (user) {
    content = (
      <>
        <Notice type="info" icon={Info} title="Siz allaqachon tizimdasiz">
          Hozir <strong>{user.name}</strong> ({user.role === "employer" ? "ish beruvchi" : "ish qidiruvchi"}) sifatida
          tizimdasiz. Yangi hisob yaratish uchun avval joriy hisobingizdan chiqing.
        </Notice>
        <div className="auth-notice-actions">
          <Link to={homeFor(user)} className="btn btn-primary btn-lg btn-block">
            Kabinetga o'tish <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-lg btn-block"
            onClick={handleSwitchAccount}
            disabled={switching}
          >
            {switching ? <Spinner size={18} /> : null}
            Hisobdan chiqib, yangi hisob yaratish
          </button>
        </div>
      </>
    );
  } else {
    content = (
      <form onSubmit={handleSubmit} noValidate>
        {formError && (
          <Notice type="error" className="auth-alert">
            {formError}
          </Notice>
        )}

        <div className="role-picker" role="radiogroup" aria-label="Hisob turini tanlang">
          <button
            type="button"
            role="radio"
            aria-checked={role === "seeker"}
            className={`role-card${role === "seeker" ? " is-active" : ""}`}
            onClick={() => handleRoleChange("seeker")}
          >
            <span className="role-icon role-icon-seeker" aria-hidden="true">
              <UserRound size={21} />
            </span>
            <span className="role-text">
              <strong>Ish qidiryapman</strong>
              <small>Vakansiyalarni ko'raman va ariza yuboraman</small>
            </span>
            <span className="role-radio" aria-hidden="true">
              {role === "seeker" && <Check size={13} />}
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={role === "employer"}
            className={`role-card${role === "employer" ? " is-active" : ""}`}
            onClick={() => handleRoleChange("employer")}
          >
            <span className="role-icon role-icon-employer" aria-hidden="true">
              <Building2 size={21} />
            </span>
            <span className="role-text">
              <strong>Xodim qidiryapman</strong>
              <small>E'lon joylayman va arizalarni ko'raman</small>
            </span>
            <span className="role-radio" aria-hidden="true">
              {role === "employer" && <Check size={13} />}
            </span>
          </button>
        </div>
        {errors.role && (
          <p className="field-error" role="alert">
            {errors.role}
          </p>
        )}

        <Field
          label={role === "employer" ? "Mas'ul shaxsning ismi" : "Ismingiz"}
          htmlFor="register-name"
          error={errors.name}
          required
        >
          <div className="input-icon-wrap">
            <UserRoundPlus size={17} className="input-icon" aria-hidden="true" />
            <input
              id="register-name"
              name="name"
              type="text"
              className={`input has-leading-icon${errors.name ? " has-error" : ""}`}
              placeholder="Masalan: Aziz Karimov"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
              autoComplete="name"
              maxLength={60}
              aria-invalid={Boolean(errors.name) || undefined}
              aria-describedby={errors.name ? "register-name-error" : undefined}
            />
          </div>
        </Field>

        <Field label="Email" htmlFor="register-email" error={errors.email} required>
          <div className="input-icon-wrap">
            <Mail size={17} className="input-icon" aria-hidden="true" />
            <input
              id="register-email"
              name="email"
              type="email"
              className={`input has-leading-icon${errors.email ? " has-error" : ""}`}
              placeholder="ism@example.uz"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              autoComplete="email"
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? "register-email-error" : undefined}
            />
          </div>
        </Field>

        {role === "employer" && (
          <Field
            label="Kompaniya nomi"
            htmlFor="register-company"
            error={errors.companyName}
            hint="Bu nom e'lonlaringizda va nomzodlarga ko'rinadi. Keyinroq profilda ham o'zgartirish mumkin."
            required
          >
            <div className="input-icon-wrap">
              <Building2 size={17} className="input-icon" aria-hidden="true" />
              <input
                id="register-company"
                name="companyName"
                type="text"
                className={`input has-leading-icon${errors.companyName ? " has-error" : ""}`}
                placeholder="Masalan: Novda Tech"
                value={companyName}
                onChange={(event) => {
                  setCompanyName(event.target.value);
                  clearError("companyName");
                }}
                autoComplete="organization"
                maxLength={80}
                aria-invalid={Boolean(errors.companyName) || undefined}
                aria-describedby={errors.companyName ? "register-company-error" : undefined}
              />
            </div>
          </Field>
        )}

        <PasswordField
          id="register-password"
          name="password"
          label="Parol"
          value={password}
          onChange={(value) => {
            setPassword(value);
            clearError("password");
          }}
          error={errors.password}
          context={pwContext}
          autoComplete="new-password"
          placeholder="Kuchli parol o'ylab toping"
          required
        />

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? (
            <>
              <Spinner size={18} /> Hisob yaratilmoqda...
            </>
          ) : (
            <>
              Hisob yaratish <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </button>

        <p className="auth-terms">
          Ro'yxatdan o'tish orqali siz IshBor qoidalariga va ma'lumotlaringiz xavfsiz saqlanishiga rozilik
          bildirasiz.
        </p>
      </form>
    );
  }

  return (
    <AuthShell
      title="Hisob yarating"
      subtitle="Bir daqiqada bepul ro'yxatdan o'ting va ish topishni yoki xodim izlashni boshlang."
      points={ASIDE_POINTS[role]}
      asideTitle="Bir hisob — cheksiz imkoniyatlar"
      asideText="Ish qidiruvchilar ariza yuboradi va holatini kuzatadi, ish beruvchilar esa e'lon joylab, nomzodlarni tanlaydi."
    >
      {content}
      {ready && !user && (
        <p className="auth-switch">
          Hisobingiz bormi?{" "}
          <Link to="/login" className="text-link">
            Kirish
          </Link>
        </p>
      )}
    </AuthShell>
  );
}
