import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  MapPin,
  Plus,
  Search,
  Sparkles,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import JobCard from "../components/JobCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { Notice, Skeleton } from "../components/ui.jsx";
import { CATEGORIES, LOCATIONS } from "../../../shared/constants.js";
import { categoryMeta, POPULAR_SEARCHES } from "../lib/catalog.js";
import { formatNumber } from "../lib/format.js";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

const STAT_ITEMS = [
  { key: "activeJobs", label: "Faol ish o'rinlari", icon: Briefcase, tone: "indigo" },
  { key: "companies", label: "Ish beruvchi kompaniyalar", icon: Building2, tone: "teal" },
  { key: "seekers", label: "Ro'yxatdagi ish qidiruvchilar", icon: Users, tone: "amber" },
  { key: "applications", label: "Yuborilgan arizalar", icon: FileText, tone: "violet" },
];

const FAQS = [
  {
    q: "IshBor'dan foydalanish pullikmi?",
    a: "Yo'q, IshBor butunlay bepul. Ish qidiruvchilar ham, ish beruvchilar ham saytdan hech qanday to'lovsiz foydalanadi.",
  },
  {
    q: "Ish beruvchi sifatida e'lon joylash qancha turadi?",
    a: "E'lon joylash mutlaqo bepul. Hisob yaratib, kompaniya nomini kiritganingizdan so'ng bir nechta e'lonni osongina joylashingiz va ularni o'zingiz boshqarishingiz mumkin.",
  },
  {
    q: "Arizam qanday ko'rib chiqiladi?",
    a: "Ariza yuborilgach, ish beruvchi uni ko'rib chiqadi va holatini «Ko'rib chiqilgan», «Qabul qilingan» yoki «Rad etilgan» ga o'zgartiradi. Siz esa holatni shaxsiy kabinetingizdagi «Arizalarim» bo'limida kuzatib borasiz.",
  },
  {
    q: "Parolimni unutdim, nima qilaman?",
    a: "Kirish sahifasidagi «Parolni unutdingizmi?» havolasini bosing. Email manzilingizga 6 xonali tasdiqlash kodi yuboriladi — u bilan yangi, kuchli parol o'rnatasiz.",
  },
  {
    q: "Ish beruvchi menga qanday bog'lanadi?",
    a: "Ariza yuborganingizda ish beruvchi profilingizdagi ism, email va telefon raqamingizni ko'radi. Shuning uchun profil ma'lumotlaringizni to'liq va aniq to'ldirib qo'ying.",
  },
];

function JobSkeletonCard() {
  return (
    <div className="job-card job-card-skeleton" aria-hidden="true">
      <div className="job-card-main">
        <div className="job-card-top">
          <Skeleton width={52} height={52} radius={14} style={{ flexShrink: 0 }} />
          <div className="job-card-skeleton-lines">
            <Skeleton width="70%" height={18} />
            <Skeleton width="45%" height={13} style={{ marginTop: 8 }} />
          </div>
        </div>
        <div className="job-card-skeleton-chips">
          <Skeleton width={88} height={26} radius={8} />
          <Skeleton width={104} height={26} radius={8} />
          <Skeleton width={92} height={26} radius={8} />
        </div>
        <Skeleton width="95%" height={13} style={{ marginTop: 14 }} />
        <Skeleton width="60%" height={13} style={{ marginTop: 8 }} />
      </div>
      <div className="job-card-side">
        <Skeleton width={130} height={34} radius={10} />
        <Skeleton width={110} height={14} />
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [meta, setMeta] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  useEffect(() => {
    document.title = "IshBor — ishonchli ish topish platformasi";
  }, []);

  const loadJobs = useCallback(() => {
    let cancelled = false;
    setJobsLoading(true);
    setJobsError("");
    api("/jobs", { query: { limit: 6, sort: "newest" } })
      .then((data) => {
        if (!cancelled) setJobs(data.items || []);
      })
      .catch((error) => {
        if (!cancelled) setJobsError(error.message || "E'lonlarni yuklab bo'lmadi.");
      })
      .finally(() => {
        if (!cancelled) setJobsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    api("/meta")
      .then((data) => {
        if (alive) setMeta(data);
      })
      .catch(() => {});
    const cancelJobs = loadJobs();
    return () => {
      alive = false;
      cancelJobs?.();
    };
  }, [loadJobs]);

  const stats = meta?.stats || { activeJobs: null, companies: null, seekers: null, applications: null };
  const categoryCounts = meta?.categoryCounts || {};

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("search", keyword.trim());
    if (location) params.set("location", location);
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : "/jobs");
  }

  function handlePopular(term) {
    navigate(`/jobs?search=${encodeURIComponent(term)}`);
  }

  const employerCtaTo = user?.role === "employer" ? "/employer/jobs/new" : "/register?role=employer";

  return (
    <div className="home">
      {/* ---------------- HERO ---------------- */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="hero-blob hero-blob-1" />
          <span className="hero-blob hero-blob-2" />
          <span className="hero-dots" />
        </div>

        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-badge">
              <Sparkles size={15} aria-hidden="true" />
              O'zbekistondagi ish e'lonlari portali
            </span>
            <h1>
              Orzuingizdagi ishni <span className="hero-highlight">bugun toping</span>
            </h1>
            <p className="hero-lead">
              Ish qidiryapsizmi yoki jamoangizga munosib xodim kerakmi? IshBor — ishonchli vakansiyalar,
              qulay qidiruv va bir necha bosishda ariza yuborish imkoniyati.
            </p>

            <form className="hero-search" onSubmit={handleSearch} role="search">
              <div className="hero-search-field hero-search-keyword">
                <Search size={19} className="hero-search-icon" aria-hidden="true" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Kasb yoki kalit so'z"
                  aria-label="Qidiruv so'zi"
                  maxLength={80}
                />
              </div>
              <div className="hero-search-field hero-search-location">
                <MapPin size={19} className="hero-search-icon" aria-hidden="true" />
                <select
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  aria-label="Hudud"
                >
                  <option value="">Butun O'zbekiston</option>
                  {LOCATIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="hero-search-caret" aria-hidden="true" />
              </div>
              <button type="submit" className="btn btn-primary btn-lg hero-search-btn">
                <Search size={18} aria-hidden="true" />
                Ish qidirish
              </button>
            </form>

            <div className="hero-popular">
              <span className="hero-popular-label">Mashhur:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button key={term} type="button" className="hero-tag" onClick={() => handlePopular(term)}>
                  {term}
                </button>
              ))}
            </div>

            <div className="hero-proof">
              <div className="hero-avatars" aria-hidden="true">
                <span className="hero-avatar hero-avatar-1">AK</span>
                <span className="hero-avatar hero-avatar-2">MD</span>
                <span className="hero-avatar hero-avatar-3">TM</span>
                <span className="hero-avatar hero-avatar-4">DZ</span>
              </div>
              <p>
                <strong>{stats.activeJobs ?? "29"} ta faol e'lon</strong> va{" "}
                <strong>{stats.companies ?? "10"} ta kompaniya</strong> sizni kutmoqda
              </p>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-stage">
              <div className="hero-stage-glow" />

              <div className="hero-job-card">
                <div className="hero-job-top">
                  <span className="hero-job-logo">NT</span>
                  <div className="hero-job-titles">
                    <strong>Frontend dasturchi (React)</strong>
                    <span>Novda Tech · Toshkent</span>
                  </div>
                  <span className="badge badge-blue">Yangi</span>
                </div>
                <div className="hero-job-chips">
                  <span>Masofadan</span>
                  <span>1–3 yil</span>
                  <span>IT va dasturlash</span>
                </div>
                <div className="hero-job-bottom">
                  <span className="hero-job-salary">
                    <Wallet size={16} />7 – 12 mln so'm
                  </span>
                  <span className="hero-job-go">
                    <ArrowRight size={17} />
                  </span>
                </div>
              </div>

              <div className="hero-float hero-float-applied">
                <span className="hero-float-icon hero-float-icon-green">
                  <CheckCircle2 size={20} />
                </span>
                <div>
                  <strong>Ariza yuborildi!</strong>
                  <span>Ish beruvchi ko'rib chiqmoqda</span>
                </div>
              </div>

              <div className="hero-float hero-float-notify">
                <span className="hero-float-icon hero-float-icon-amber">
                  <Bell size={18} />
                </span>
                <div>
                  <strong>Sizni tanlashdi!</strong>
                  <span>Kimdir sizni ko'rib chiqdi</span>
                </div>
              </div>

              <div className="hero-float hero-float-stat">
                <strong>{stats.activeJobs ?? 29}+</strong>
                <span>faol ish o'rni</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- STATISTIKA ---------------- */}
      <section className="stats-strip" aria-label="Sayt statistikasi">
        <div className="container">
          <div className="stats-grid">
            {STAT_ITEMS.map(({ key, label, icon: Icon, tone }) => (
              <div key={key} className="stat-card">
                <span className={`stat-icon stat-icon-${tone}`}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div className="stat-text">
                  <strong>{stats[key] === null ? "—" : formatNumber(stats[key])}</strong>
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- KATEGORIYALAR ---------------- */}
      <section className="section categories-section" id="kategoriyalar">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Kategoriyalar</span>
              <h2>Yo'nalishingizni tanlang</h2>
              <p>O'zingizga mos sohani topib, mos ish o'rinlarini ko'rib chiqing.</p>
            </div>
            <Link to="/jobs" className="section-link">
              Barcha ishlarni ko'rish <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="cat-grid">
            {CATEGORIES.map((category) => {
              const visual = categoryMeta(category);
              const Icon = visual.icon;
              const count = categoryCounts[category];
              return (
                <Link
                  key={category}
                  to={`/jobs?category=${encodeURIComponent(category)}`}
                  className="cat-card"
                >
                  <span
                    className="cat-icon"
                    style={{ background: visual.soft, color: visual.color }}
                    aria-hidden="true"
                  >
                    <Icon size={22} />
                  </span>
                  <span className="cat-info">
                    <strong>{category}</strong>
                    <small>{count === undefined ? "Ishlarni ko'rish" : `${count} ta faol e'lon`}</small>
                  </span>
                  <ArrowUpRight size={18} className="cat-arrow" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- YANGI E'LONLAR ---------------- */}
      <section className="section latest-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Yangi e'lonlar</span>
              <h2>So'nggi qo'shilgan ish o'rinlari</h2>
              <p>Eng yangi imkoniyatlar — birinchi bo'lib ariza yuboring.</p>
            </div>
            <Link to="/jobs" className="section-link">
              Barchasini ko'rish <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          {jobsLoading ? (
            <div className="job-grid">
              {Array.from({ length: 4 }).map((_, index) => (
                <JobSkeletonCard key={index} />
              ))}
            </div>
          ) : jobsError ? (
            <Notice
              type="error"
              title="E'lonlarni yuklab bo'lmadi"
              action={
                <button type="button" className="btn btn-secondary btn-sm" onClick={loadJobs}>
                  Qayta urinish
                </button>
              }
            >
              {jobsError}
            </Notice>
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="Hozircha faol e'lonlar yo'q"
              text="Tez orada yangi ish o'rinlari paydo bo'ladi. Birozdan so'ng qayta tekshirib ko'ring."
            />
          ) : (
            <div className="job-grid">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          <div className="section-foot">
            <Link to="/jobs" className="btn btn-secondary btn-lg">
              Barcha ish o'rinlarini ko'rish <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- QANDAY ISHLAYDI ---------------- */}
      <section className="section how-section" id="qanday-ishlaydi">
        <div className="container">
          <div className="section-head section-head-center">
            <div>
              <span className="section-eyebrow">Qanday ishlaydi?</span>
              <h2>Uch qadamda boshlang</h2>
              <p>Ish qidiruvchi bo'lasizmi yoki ish beruvchimi — jarayon juda oddiy va tushunarli.</p>
            </div>
          </div>

          <div className="how-grid">
            <div className="how-card">
              <div className="how-card-head">
                <span className="how-icon how-icon-seeker" aria-hidden="true">
                  <UserRound size={24} />
                </span>
                <div>
                  <h3>Ish qidiryapman</h3>
                  <p>O'zingizga mos ishni topib, bir necha bosishda ariza yuboring.</p>
                </div>
              </div>
              <ol className="how-steps">
                <li>
                  <span className="how-step-num">1</span>
                  <div>
                    <strong>Ro'yxatdan o'ting</strong>
                    <p>Bir daqiqada bepul hisob yarating va profilingizni to'ldiring.</p>
                  </div>
                </li>
                <li>
                  <span className="how-step-num">2</span>
                  <div>
                    <strong>Mos ishni toping</strong>
                    <p>Kategoriya, hudud, bandlik turi va maosh bo'yicha filtrlab tanlang.</p>
                  </div>
                </li>
                <li>
                  <span className="how-step-num">3</span>
                  <div>
                    <strong>Ariza yuboring va kuzatib boring</strong>
                    <p>Qisqa xat qoldiring, holatini esa «Arizalarim» bo'limida kuzatib turing.</p>
                  </div>
                </li>
              </ol>
              <Link to="/jobs" className="btn btn-primary how-card-btn">
                Ishlarni ko'rish <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>

            <div className="how-card how-card-employer">
              <div className="how-card-head">
                <span className="how-icon how-icon-employer" aria-hidden="true">
                  <Building2 size={24} />
                </span>
                <div>
                  <h3>Ish beruvchiman</h3>
                  <p>E'lon joylang va kelgan arizalarni qulay panelda boshqaring.</p>
                </div>
              </div>
              <ol className="how-steps">
                <li>
                  <span className="how-step-num how-step-num-amber">1</span>
                  <div>
                    <strong>Hisob yarating</strong>
                    <p>Kompaniya nomini kiritib, ish beruvchi hisobini oching.</p>
                  </div>
                </li>
                <li>
                  <span className="how-step-num how-step-num-amber">2</span>
                  <div>
                    <strong>E'lon joylang</strong>
                    <p>Lavozim, maosh va talablarni to'ldiring — e'lon darhol saytda chiqadi.</p>
                  </div>
                </li>
                <li>
                  <span className="how-step-num how-step-num-amber">3</span>
                  <div>
                    <strong>Arizalarni ko'rib chiqing</strong>
                    <p>Nomzodlar bilan tanishing, ularni qabul qiling yoki rad eting.</p>
                  </div>
                </li>
              </ol>
              <Link to={employerCtaTo} className="btn btn-amber how-card-btn">
                <Plus size={17} aria-hidden="true" />
                Bepul e'lon joylash
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- ISH BERUVCHILAR UCHUN CTA ---------------- */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-band">
            <span className="cta-deco cta-deco-1" aria-hidden="true" />
            <span className="cta-deco cta-deco-2" aria-hidden="true" />
            <div className="cta-copy">
              <h2>Munosib nomzodni tezroq toping</h2>
              <p>
                E'loningizni bugun joylang — birinchi arizalar allaqachon ertaga kelishi mumkin.
                Ro'yxatdan o'tish ham, e'lon joylash ham mutlaqo bepul.
              </p>
              <ul className="cta-points">
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" /> E'lon joylash bepul
                </li>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" /> Arizalarni bir joyda boshqarish
                </li>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" /> Nomzodlar bilan to'g'ridan-to'g'ri aloqa
                </li>
              </ul>
            </div>
            <div className="cta-action">
              <Link to={employerCtaTo} className="btn btn-light btn-lg">
                {user?.role === "employer" ? "Yangi e'lon joylash" : "Bepul e'lon joylash"}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <span>Kredit karta talab qilinmaydi</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- SAVOL-JAVOBLAR ---------------- */}
      <section className="section faq-section" id="savollar">
        <div className="container">
          <div className="section-head section-head-center">
            <div>
              <span className="section-eyebrow">Savol-javoblar</span>
              <h2>Ko'p so'raladigan savollar</h2>
              <p>Savolingizga javob topa olmadingizmi? Kirish sahifasidagi demo hisoblar orqali saytni sinab ko'ring.</p>
            </div>
          </div>

          <div className="faq-list">
            {FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>
                  <span>{item.q}</span>
                  <span className="faq-caret" aria-hidden="true">
                    <ChevronDown size={19} />
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
