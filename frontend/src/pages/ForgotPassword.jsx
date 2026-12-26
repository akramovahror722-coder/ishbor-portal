import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FlaskConical,
  KeyRound,
  Mail,
  RefreshCw,
  Timer,
} from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { Field, Notice, Spinner } from "../components/ui.jsx";
import {
  RESET_CODE_RESEND_COOLDOWN_SECONDS,
  RESET_CODE_TTL_MINUTES,
} from "../../../shared/constants.js";
import { checkPassword } from "../../../shared/passwordPolicy.js";
import { ApiError, api } from "../lib/api.js";
import { useToast } from "../lib/toast.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STEP_LABELS = ["Email", "Kod va parol", "Tayyor"];

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function ForgotPassword() {
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [devCode, setDevCode] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [expiresAt, setExpiresAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [doneMessage, setDoneMessage] = useState("");

  const pwContext = useMemo(() => ({ email }), [email]);

  useEffect(() => {
    document.title = "Parolni tiklash — IshBor";
  }, []);

  useEffect(() => {
    if (step !== 2) return undefined;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [step, resendAt, expiresAt]);

  const cooldownLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const expiryLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const expired = step === 2 && expiryLeft <= 0;

  function clearError(key) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function startStepTwo(data) {
    const timestamp = Date.now();
    setMessage(data.message || "");
    setDevCode(data.devCode || "");
    setResendAt(timestamp + RESET_CODE_RESEND_COOLDOWN_SECONDS * 1000);
    setExpiresAt(timestamp + RESET_CODE_TTL_MINUTES * 60 * 1000);
    setNow(timestamp);
    setCode("");
    setNewPassword("");
    setErrors({});
    setInfo("");
    setStep(2);
  }

  async function handleSendEmail(event) {
    event.preventDefault();
    if (busy) return;
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      setEmailError("To'g'ri email manzil kiriting (masalan: ism@example.uz).");
      return;
    }

    setEmailError("");
    setErrors({});
    setBusy("send");
    try {
      const data = await api("/auth/forgot-password", {
        method: "POST",
        body: { email: cleanEmail },
      });
      setEmail(cleanEmail);
      startStepTwo(data);
    } catch (error) {
      if (error instanceof ApiError && error.fields?.email) {
        setEmailError(error.fields.email);
      } else {
        setErrors({ general: error.message || "Kod yuborib bo'lmadi. Qayta urinib ko'ring." });
      }
    } finally {
      setBusy("");
    }
  }

  async function handleResend() {
    if (busy || cooldownLeft > 0) return;
    setBusy("resend");
    setInfo("");
    clearError("code");
    try {
      const data = await api("/auth/forgot-password", { method: "POST", body: { email } });
      const timestamp = Date.now();
      setMessage(data.message || message);
      if (data.devCode) setDevCode(data.devCode);
      setResendAt(timestamp + RESET_CODE_RESEND_COOLDOWN_SECONDS * 1000);
      setExpiresAt(timestamp + RESET_CODE_TTL_MINUTES * 60 * 1000);
      setNow(timestamp);
      setCode("");
      setInfo(
        data.devCode
          ? "Yangi kod yaratildi va yuqorida ko'rsatildi."
          : "Agar bu email tizimda ro'yxatdan o'tgan bo'lsa, yangi kod yuborildi. Pochtangizni (spam papkasini ham) tekshiring."
      );
      toast.success("Yangi kod yuborildi.");
    } catch (error) {
      setErrors({ general: error.message || "Kodni qayta yuborib bo'lmadi. Birozdan so'ng urinib ko'ring." });
    } finally {
      setBusy("");
    }
  }

  async function handleReset(event) {
    event.preventDefault();
    if (busy) return;

    const cleanCode = code.replace(/\D/g, "");
    const nextErrors = {};
    if (!/^\d{6}$/.test(cleanCode)) {
      nextErrors.code = "6 xonali tasdiqlash kodini kiriting.";
    }
    const passwordCheck = checkPassword(newPassword, { email });
    if (!passwordCheck.valid) {
      nextErrors.newPassword = passwordCheck.errors[0] || "Yangi parol talablarga mos emas.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (expired) {
      setErrors({ code: "Kodning muddati tugagan. Yangi kod so'rab, qayta urinib ko'ring." });
      return;
    }

    setErrors({});
    setBusy("reset");
    try {
      const data = await api("/auth/reset-password", {
        method: "POST",
        body: { email, code: cleanCode, newPassword },
      });
      setDoneMessage(data.message || "Parolingiz muvaffaqiyatli yangilandi.");
      setStep(3);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields && Object.keys(error.fields).length > 0) {
          setErrors(error.fields);
          // Urinishlar tugagan yoki kod muddati o'tgan bo'lsa, qayta kod so'rashni darhol yoqamiz.
          const codeError = error.fields.code || "";
          if (codeError.includes("Urinishlar tugadi") || codeError.includes("muddati tugagan")) {
            setResendAt(Date.now());
            setExpiresAt(Date.now());
          }
        } else {
          setErrors({ general: error.message });
        }
      } else {
        setErrors({ general: "Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring." });
      }
    } finally {
      setBusy("");
    }
  }

  function handleCodeChange(event) {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    clearError("code");
  }

  function applyDevCode() {
    setCode(devCode);
    clearError("code");
    toast.success("Kod maydonga qo'yildi.");
  }

  function backToEmail() {
    setStep(1);
    setErrors({});
    setInfo("");
    setCode("");
    setNewPassword("");
    setDevCode("");
  }

  return (
    <AuthShell
      title="Parolni tiklash"
      subtitle="Emailingizga yuborilgan 6 xonali kod bilan parolingizni bir necha bosishda yangilang."
      points={[
        `Kod ${RESET_CODE_TTL_MINUTES} daqiqa amal qiladi`,
        "Kod bir marta ishlatiladi va darhol kuchini yo'qotadi",
        "Yangi parol kuchli bo'lishi shart",
      ]}
      asideTitle="Parolingizni unutdingizmi? Muammo emas"
      asideText="Email manzilingizni kiriting — biz sizga 6 xonali tasdiqlash kodini yuboramiz. Kod bilan yangi, kuchli parol o'rnatishingiz mumkin."
    >
      <ol className="auth-steps" aria-label="Tiklash bosqichlari">
        {STEP_LABELS.map((label, index) => {
          const number = index + 1;
          const stateClass = step === number ? " is-current" : step > number ? " is-done" : "";
          return (
            <li key={label} className={`auth-step${stateClass}`} aria-current={step === number ? "step" : undefined}>
              <span className="auth-step-dot" aria-hidden="true">
                {step > number ? <Check size={13} /> : number}
              </span>
              <span className="auth-step-label">{label}</span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <form onSubmit={handleSendEmail} noValidate>
          {errors.general && (
            <Notice type="error" className="auth-alert">
              {errors.general}
            </Notice>
          )}

          <p className="auth-lead">
            Hisobingizga bog'langan email manzilni kiriting. Biz unga 6 xonali tasdiqlash kodini yuboramiz.
          </p>

          <Field label="Email manzil" htmlFor="forgot-email" error={emailError} required>
            <div className="input-icon-wrap">
              <Mail size={17} className="input-icon" aria-hidden="true" />
              <input
                id="forgot-email"
                name="email"
                type="email"
                className={`input has-leading-icon${emailError ? " has-error" : ""}`}
                placeholder="ism@example.uz"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (emailError) setEmailError("");
                }}
                autoComplete="email"
                aria-invalid={Boolean(emailError) || undefined}
                aria-describedby={emailError ? "forgot-email-error" : undefined}
                autoFocus
              />
            </div>
          </Field>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={Boolean(busy)}>
            {busy === "send" ? (
              <>
                <Spinner size={18} /> Yuborilmoqda...
              </>
            ) : (
              <>
                Kod yuborish <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>

          <p className="auth-switch auth-switch-inside">
            <Link to="/login" className="text-link text-link-back">
              <ArrowLeft size={16} aria-hidden="true" /> Kirish sahifasiga qaytish
            </Link>
          </p>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleReset} noValidate>
          {errors.general && (
            <Notice type="error" className="auth-alert">
              {errors.general}
            </Notice>
          )}

          {devCode ? (
            <>
              <Notice type="info" icon={FlaskConical} className="auth-alert">
                <strong>Sinov rejimi:</strong> haqiqiy email yuborilmadi (pochta xizmati hali sozlanmagan).
                Tasdiqlash kodi quyida ko'rsatilgan.
              </Notice>
              <div className="dev-code-box">
                <div className="dev-code-row">
                  <span className="dev-code-label">Sizning kodingiz</span>
                  <strong className="dev-code" aria-live="polite">
                    {devCode}
                  </strong>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={applyDevCode}>
                    <Check size={15} aria-hidden="true" /> Kodni qo'llash
                  </button>
                </div>
              </div>
            </>
          ) : (
            <Notice type="info" icon={Mail} className="auth-alert">
              {message || "Kod emailingizga yuborildi. Pochtangizni (spam papkasini ham) tekshiring."}
            </Notice>
          )}

          {info && (
            <Notice type="success" className="auth-alert">
              {info}
            </Notice>
          )}

          <Field label="Tasdiqlash kodi" htmlFor="reset-code" error={errors.code} required>
            <div className="input-icon-wrap">
              <KeyRound size={17} className="input-icon" aria-hidden="true" />
              <input
                id="reset-code"
                name="code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                className={`input has-leading-icon code-input${errors.code ? " has-error" : ""}${
                  /^\d{6}$/.test(code) ? " is-complete" : ""
                }`}
                placeholder="6 xonali kod"
                value={code}
                onChange={handleCodeChange}
                autoComplete="one-time-code"
                aria-invalid={Boolean(errors.code) || undefined}
                aria-describedby={errors.code ? "reset-code-error" : "reset-code-hint"}
                autoFocus
              />
            </div>
          </Field>

          <div className="reset-timers">
            <span className={`reset-timer${expired ? " is-expired" : ""}`}>
              <Timer size={15} aria-hidden="true" />
              {expired ? "Kod muddati tugadi" : `Kod amal qilishi: ${formatClock(expiryLeft)}`}
            </span>
            <button
              type="button"
              className="text-btn"
              onClick={handleResend}
              disabled={cooldownLeft > 0 || busy === "resend"}
            >
              {busy === "resend" ? (
                <Spinner size={14} />
              ) : (
                <RefreshCw size={14} aria-hidden="true" />
              )}
              {cooldownLeft > 0 ? `Qayta yuborish (${cooldownLeft}s)` : "Kodni qayta yuborish"}
            </button>
          </div>

          <PasswordField
            id="reset-new-password"
            name="newPassword"
            label="Yangi parol"
            value={newPassword}
            onChange={(value) => {
              setNewPassword(value);
              clearError("newPassword");
            }}
            error={errors.newPassword}
            context={pwContext}
            autoComplete="new-password"
            placeholder="Yangi kuchli parol o'ylab toping"
            required
          />

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={Boolean(busy) || expired}
          >
            {busy === "reset" ? (
              <>
                <Spinner size={18} /> Saqlanmoqda...
              </>
            ) : (
              <>
                Parolni yangilash <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>

          <p className="auth-switch auth-switch-inside">
            <button type="button" className="text-btn" onClick={backToEmail}>
              <ArrowLeft size={16} aria-hidden="true" /> Boshqa email bilan urinish
            </button>
          </p>
        </form>
      )}

      {step === 3 && (
        <div className="auth-success">
          <div className="auth-success-icon" aria-hidden="true">
            <CheckCircle2 size={36} />
          </div>
          <h2>Parolingiz yangilandi!</h2>
          <p>{doneMessage}</p>
          <Link to="/login" state={{ email }} className="btn btn-primary btn-lg btn-block">
            Yangi parol bilan kirish <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/" className="btn btn-ghost btn-block">
            Bosh sahifaga qaytish
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
