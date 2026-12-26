import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  checkPassword,
  generateStrongPassword,
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULE_SHORT,
} from "../../../shared/passwordPolicy.js";

/**
 * Parol maydoni: ko'rsatish/yashirish, kuchlilik o'lchagichi, talablar ro'yxati,
 * kuchli parol generatori va zaif/mashhur parol uchun kuchliroq variant taklifi.
 */
export default function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  hint,
  context,
  autoComplete,
  placeholder = "Parolingizni kiriting",
  showMeter = true,
  required = false,
  className = "",
  maxLength = 128,
}) {
  const [visible, setVisible] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [justGenerated, setJustGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  const contextName = context?.name || "";
  const contextEmail = context?.email || "";
  const hasPersonalContext = Boolean(contextName.trim() || contextEmail.trim());

  const result = useMemo(
    () => checkPassword(value || "", { name: contextName, email: contextEmail }),
    [value, contextName, contextEmail]
  );

  // Zaif yoki mashhur parol kiritilganda avtomatik kuchliroq variant taklif qilamiz.
  useEffect(() => {
    if (!showMeter) return;
    if (value && !result.valid) {
      if (!suggestion || suggestion === value) {
        const next = generateStrongPassword(14);
        if (checkPassword(next, { name: contextName, email: contextEmail }).valid) {
          setSuggestion(next);
        }
      }
    }
  }, [showMeter, value, result.valid, suggestion, contextName, contextEmail]);

  const checklist = [
    { key: "length", label: `${PASSWORD_MIN_LENGTH}+ belgi` },
    { key: "upper", label: "Katta harf (A–Z)" },
    { key: "lower", label: "Kichik harf (a–z)" },
    { key: "digit", label: "Raqam (0–9)" },
    { key: "symbol", label: "Maxsus belgi (!@#$…)" },
    { key: "notCommon", label: "Mashhur parol emas" },
    ...(hasPersonalContext ? [{ key: "personal", label: "Shaxsiy ma'lumotsiz" }] : []),
  ];

  function handleInput(event) {
    setJustGenerated(false);
    setCopied(false);
    onChange(event.target.value);
  }

  function applyGenerated(password) {
    onChange(password);
    setVisible(true);
    setJustGenerated(true);
    setCopied(false);
    setSuggestion("");
  }

  function handleGenerate() {
    applyGenerated(generateStrongPassword(14));
  }

  function handleNewSuggestion() {
    setSuggestion(generateStrongPassword(14));
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied("error");
    }
  }

  const showClientHint = showMeter && value && !result.valid && result.errors.length > 0;
  const describedBy = error ? `${id}-error` : showClientHint ? `${id}-hint` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`field pw-field${error ? " field-invalid" : ""} ${className}`}>
      <div className="pw-label-row">
        {label && (
          <label className="field-label" htmlFor={id}>
            {label}
            {required && (
              <span className="req" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        {showMeter && (
          <button type="button" className="pw-gen-link" onClick={handleGenerate}>
            <Wand2 size={15} aria-hidden="true" />
            Kuchli parol yarating
          </button>
        )}
      </div>

      <div className="pw-input-wrap">
        <Lock size={17} className="pw-icon" aria-hidden="true" />
        <input
          id={id}
          name={name || id}
          type={visible ? "text" : "password"}
          className={`input pw-input${error ? " has-error" : ""}`}
          value={value || ""}
          onChange={handleInput}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          maxLength={maxLength}
          spellCheck={false}
          autoCapitalize="off"
          required={required}
        />
        <button
          type="button"
          className="pw-eye"
          onClick={() => setVisible((open) => !open)}
          aria-label={visible ? "Parolni yashirish" : "Parolni ko'rsatish"}
          title={visible ? "Parolni yashirish" : "Parolni ko'rsatish"}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>

      {error ? (
        <p className="field-error" id={`${id}-error`} role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : showClientHint ? (
        <p className="pw-hint-error" id={`${id}-hint`}>
          <AlertCircle size={14} aria-hidden="true" />
          <span>{result.errors[0]}</span>
        </p>
      ) : hint ? (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}

      {showMeter && (
        <div className="pw-meter-block">
          {value ? (
            <div className="pw-meter" aria-live="polite">
              <div className="pw-bars" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`pw-bar${result.score >= step ? ` is-on pw-score-${result.score}` : ""}`}
                  />
                ))}
              </div>
              <span className={`pw-level pw-level-${result.score}`}>
                {result.valid ? result.level : `${result.level} — hali mos emas`}
              </span>
            </div>
          ) : (
            <p className="pw-rule-hint">{PASSWORD_RULE_SHORT}</p>
          )}

          {value && !result.valid && (
            <div className="pw-suggest">
              <div className="pw-suggest-head">
                <Sparkles size={16} aria-hidden="true" />
                <span>Bu parol talablarga mos emas. Mana kuchliroq variant:</span>
              </div>
              <div className="pw-suggest-row">
                <code className="pw-suggest-code">{suggestion}</code>
                <div className="pw-suggest-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => applyGenerated(suggestion)}
                    disabled={!suggestion}
                  >
                    <Check size={15} aria-hidden="true" />
                    Qo'llash
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleNewSuggestion}>
                    <RefreshCw size={15} aria-hidden="true" />
                    Boshqa
                  </button>
                </div>
              </div>
            </div>
          )}

          <ul className="pw-checklist" aria-label="Parol talablari">
            {checklist.map((item) => {
              const ok = Boolean(value) && Boolean(result.checks[item.key]);
              const bad = Boolean(value) && !ok;
              return (
                <li key={item.key} className={`pw-check${ok ? " is-ok" : bad ? " is-bad" : ""}`}>
                  <span className="pw-check-icon" aria-hidden="true">
                    {ok ? <Check size={12} /> : bad ? <X size={12} /> : <span className="pw-dot" />}
                  </span>
                  {item.label}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {justGenerated && value && result.valid && (
        <div className="pw-generated-note" role="status">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>Kuchli parol tayyor va maydonga qo'yildi. Uni xavfsiz joyga yozib qo'ying.</span>
          <button type="button" className="pw-copy-btn" onClick={handleCopy}>
            {copied === true ? (
              <>
                <Check size={14} aria-hidden="true" /> Nusxalandi
              </>
            ) : copied === "error" ? (
              "Qo'lda nusxalang"
            ) : (
              <>
                <Copy size={14} aria-hidden="true" /> Nusxalash
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
