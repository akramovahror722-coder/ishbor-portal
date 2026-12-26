import { Link } from "react-router-dom";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { LogoMark } from "./Logo.jsx";

const DEFAULT_POINTS = [
  "Ro'yxatdan o'tish mutlaqo bepul",
  "Bir necha bosishda ariza yuboring",
  "Arizalar holatini kuzatib boring",
];

export default function AuthShell({ children, title, subtitle, points = DEFAULT_POINTS, asideTitle, asideText }) {
  return (
    <div className="auth-page">
      <div className="container auth-container">
        <div className="auth-card">
          <aside className="auth-aside">
            <div className="auth-aside-glow auth-aside-glow-1" aria-hidden="true" />
            <div className="auth-aside-glow auth-aside-glow-2" aria-hidden="true" />

            <Link to="/" className="auth-brand" aria-label="IshBor — bosh sahifa">
              <span className="auth-brand-mark">
                <LogoMark size={38} />
              </span>
              <span className="auth-brand-text">
                Ish<span>Bor</span>
              </span>
            </Link>

            <div className="auth-aside-content">
              <h2>{asideTitle || "Orzuingizdagi ish — shu yerdan boshlanadi"}</h2>
              <p>
                {asideText ||
                  "IshBor — ish qidiruvchilar va ish beruvchilarni bir joyda birlashtiruvchi qulay platforma."}
              </p>
              <ul className="auth-points">
                {points.map((point) => (
                  <li key={point}>
                    <CheckCircle2 size={19} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="auth-aside-footer">
              <div className="auth-aside-stats">
                <div>
                  <strong>29+</strong>
                  <span>faol ish o'rni</span>
                </div>
                <div>
                  <strong>10 ta</strong>
                  <span>kompaniya</span>
                </div>
                <div>
                  <strong>0 so'm</strong>
                  <span>foydalanish uchun</span>
                </div>
              </div>
              <p className="auth-aside-safe">
                <ShieldCheck size={15} aria-hidden="true" /> Ma'lumotlaringiz xavfsiz saqlanadi
              </p>
            </div>
          </aside>

          <section className="auth-main">
            <div className="auth-main-head">
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            {children}
          </section>
        </div>
      </div>
    </div>
  );
}
