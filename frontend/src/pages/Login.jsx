import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Mail, UserRound } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { Field, Notice, Spinner } from "../components/ui.jsx";
import { ApiError } from "../lib/api.js";
import { homeFor, useAuth } from "../lib/auth.jsx";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../lib/demo.js";
import { useToast } from "../lib/toast.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Login'dan keyin qayerga o'tishni aniqlaydi (rolga mos ravishda). */
export function resolveDestination(user, from) {
  if (!from || typeof from !== "string" || !from.startsWith("/") || from.startsWith("//")) {
    return homeFor(user);
  }
  const path = from.split("?")[0];
  if (["/login", "/register", "/forgot-password"].some((p) => path === p || path.startsWith(`${p}/`))) {
    return homeFor(user);
  }
  if (user.role === "seeker" && path.startsWith("/employer")) return homeFor(user);
  if (user.role === "employer" && path.startsWith("/dashboard")) return homeFor(user);
  return from;
}

export default function Login() {
  const { user, ready, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState("");

  const from = location.state?.from;

  useEffect(() => {
    document.title = "Kirish — IshBor";
  }, []);

  // Agar foydalanuvchi allaqachon tizimda bo'lsa, uni kabinetiga yuboramiz.
  useEffect(() => {
    if (ready && user && !busy) {
      navigate(homeFor(user), { replace: true });
    }
  }, [ready, user, busy, navigate]);

  async function performLogin(loginEmail, loginPassword, mode) {
    const fieldErrors = {};
    if (!EMAIL_RE.test(loginEmail.trim())) fieldErrors.email = "To'g'ri email manzil kiriting.";
    if (!loginPassword) fieldErrors.password = "Parolingizni kiriting.";
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setFormError("");
    setBusy(mode);
    try {
      const data = await login(loginEmail.trim().toLowerCase(), loginPassword);
      toast.success(data.message || "Xush kelibsiz!");
      navigate(resolveDestination(data.user, from), { replace: true });
    } catch (error) {
      setBusy("");
      if (error instanceof ApiError) {
        setErrors(error.fields || {});
        if (!error.fields || Object.keys(error.fields).length === 0) {
          setFormError(error.message);
        }
      } else {
        setFormError("Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    performLogin(email, password, "form");
  }

  function handleDemoLogin(demo) {
    if (busy) return;
    setEmail(demo.email);
    setPassword(DEMO_PASSWORD);
    performLogin(demo.email, DEMO_PASSWORD, demo.email);
  }

  return (
    <AuthShell
      title="Xush kelibsiz!"
      subtitle="Hisobingizga kirib, ish o'rinlariga ariza yuboring yoki e'lonlaringizni boshqaring."
      points={[
        "Bir necha bosishda ariza yuboring",
        "Arizalar holatini kuzatib boring",
        "Ish beruvchilar uchun qulay boshqaruv paneli",
      ]}
      asideTitle="Orzuingizdagi ish — shu yerdan boshlanadi"
      asideText="Ish qidiryapsizmi yoki xodim qidiryapsizmi — IshBor ikkalasi uchun ham qulay va tushunarli."
    >
      <form onSubmit={handleSubmit} noValidate>
        {formError && (
          <Notice type="error" className="auth-alert">
            {formError}
          </Notice>
        )}

        <Field label="Email" htmlFor="login-email" error={errors.email} required>
          <div className="input-icon-wrap">
            <Mail size={17} className="input-icon" aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              type="email"
              className={`input has-leading-icon${errors.email ? " has-error" : ""}`}
              placeholder="ism@example.uz"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              autoComplete="email"
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              autoFocus={!location.state?.email}
            />
          </div>
        </Field>

        <PasswordField
          id="login-password"
          name="password"
          label="Parol"
          value={password}
          onChange={(value) => {
            setPassword(value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
          autoComplete="current-password"
          placeholder="Parolingizni kiriting"
          showMeter={false}
          required
        />

        <div className="auth-links-row">
          <Link to="/forgot-password" className="text-link">
            Parolni unutdingizmi?
          </Link>
        </div>

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={Boolean(busy)}>
          {busy === "form" ? (
            <>
              <Spinner size={18} /> Kirilmoqda...
            </>
          ) : (
            <>
              Kirish <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="auth-divider">
        <span>yoki demo hisob bilan sinab ko'ring</span>
      </div>

      <div className="demo-box">
        <p className="demo-title">Tayyor demo hisoblar — bir bosishda kiring</p>
        <div className="demo-list">
          {DEMO_ACCOUNTS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              className="demo-account"
              onClick={() => handleDemoLogin(demo)}
              disabled={Boolean(busy)}
            >
              <span className={`demo-icon demo-icon-${demo.role}`} aria-hidden="true">
                {demo.role === "seeker" ? <UserRound size={19} /> : <Building2 size={19} />}
              </span>
              <span className="demo-info">
                <strong>
                  {demo.title}
                  {demo.company ? <em> · {demo.company}</em> : null}
                </strong>
                <small>{demo.description}</small>
              </span>
              <span className="demo-go" aria-hidden="true">
                {busy === demo.email ? <Spinner size={17} /> : <ArrowRight size={18} />}
              </span>
            </button>
          ))}
        </div>
        <p className="demo-password">
          Demo hisoblar paroli: <code>{DEMO_PASSWORD}</code>
        </p>
      </div>

      <p className="auth-switch">
        Hisobingiz yo'qmi?{" "}
        <Link to="/register" className="text-link">
          Ro'yxatdan o'ting
        </Link>
      </p>
    </AuthShell>
  );
}
