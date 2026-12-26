import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import JobCard from "../components/JobCard.jsx";
import Pagination from "../components/Pagination.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { Notice, Skeleton } from "../components/ui.jsx";
import {
  CATEGORIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  LOCATIONS,
} from "../../../shared/constants.js";
import { SALARY_FILTER_OPTIONS, SORT_OPTIONS } from "../lib/catalog.js";
import { api } from "../lib/api.js";

const PAGE_LIMIT = 6;

function ListSkeleton() {
  return (
    <div className="job-card job-card-skeleton" aria-hidden="true">
      <div className="job-card-main">
        <div className="job-card-top">
          <Skeleton width={52} height={52} radius={14} style={{ flexShrink: 0 }} />
          <div className="job-card-skeleton-lines">
            <Skeleton width="62%" height={18} />
            <Skeleton width="40%" height={13} style={{ marginTop: 8 }} />
          </div>
        </div>
        <div className="job-card-skeleton-chips">
          <Skeleton width={88} height={26} radius={8} />
          <Skeleton width={104} height={26} radius={8} />
          <Skeleton width={92} height={26} radius={8} />
        </div>
        <Skeleton width="94%" height={13} style={{ marginTop: 14 }} />
        <Skeleton width="58%" height={13} style={{ marginTop: 8 }} />
      </div>
      <div className="job-card-side">
        <Skeleton width={130} height={34} radius={10} />
        <Skeleton width={110} height={14} />
      </div>
    </div>
  );
}

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = searchParams.get("category") || "";
  const rawLocation = searchParams.get("location") || "";
  const rawType = searchParams.get("type") || "";
  const rawExperience = searchParams.get("experience") || "";
  const rawMinSalary = searchParams.get("minSalary") || "";
  const rawSort = searchParams.get("sort") || "newest";
  const rawPage = Number(searchParams.get("page")) || 1;

  const category = CATEGORIES.includes(rawCategory) ? rawCategory : "";
  const location = LOCATIONS.includes(rawLocation) ? rawLocation : "";
  const type = EMPLOYMENT_TYPES.includes(rawType) ? rawType : "";
  const experience = EXPERIENCE_LEVELS.includes(rawExperience) ? rawExperience : "";
  const minSalary = SALARY_FILTER_OPTIONS.some((o) => o.value === rawMinSalary) ? rawMinSalary : "";
  const sort = SORT_OPTIONS.some((o) => o.value === rawSort) ? rawSort : "newest";
  const page = rawPage >= 1 ? Math.floor(rawPage) : 1;
  const search = (searchParams.get("search") || "").slice(0, 80);

  const [searchInput, setSearchInput] = useState(search);
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1, limit: PAGE_LIMIT });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [meta, setMeta] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const resultsRef = useRef(null);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    document.title = search ? `«${search}» bo'yicha ish o'rinlari — IshBor` : "Ish o'rinlari — IshBor";
  }, [search]);

  useEffect(() => {
    let alive = true;
    api("/meta")
      .then((info) => {
        if (alive) setMeta(info);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    const query = { limit: PAGE_LIMIT, page, sort };
    if (search) query.search = search;
    if (category) query.category = category;
    if (location) query.location = location;
    if (type) query.type = type;
    if (experience) query.experience = experience;
    if (minSalary) query.minSalary = minSalary;

    api("/jobs", { query })
      .then((result) => {
        if (alive) {
          setData({
            items: result.items || [],
            total: result.total || 0,
            page: result.page || 1,
            pages: result.pages || 1,
            limit: result.limit || PAGE_LIMIT,
          });
        }
      })
      .catch((err) => {
        if (alive) setError(err.message || "E'lonlarni yuklab bo'lmadi.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [search, category, location, type, experience, minSalary, sort, page, reloadKey]);

  const scrollToResults = useCallback(() => {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  }, []);

  const updateParams = useCallback(
    (patch, { resetPage = true } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === "" || value === null || value === undefined) next.delete(key);
            else next.set(key, String(value));
          }
          if ("sort" in patch && (patch.sort === "newest" || patch.sort === "")) next.delete("sort");
          if ("page" in patch) {
            if (Number(patch.page) <= 1) next.delete("page");
          } else if (resetPage) {
            next.delete("page");
          }
          return next;
        },
        { replace: false }
      );
    },
    [setSearchParams]
  );

  function applyFilter(patch) {
    updateParams(patch);
    scrollToResults();
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    applyFilter({ search: searchInput.trim() });
  }

  function clearAll() {
    setSearchParams({}, { replace: false });
    setFiltersOpen(false);
    scrollToResults();
  }

  function goToPage(nextPage) {
    updateParams({ page: nextPage }, { resetPage: false });
    scrollToResults();
  }

  const activeChips = [];
  if (search) activeChips.push({ key: "search", label: `Qidiruv: «${search}»`, clear: { search: "" } });
  if (category) activeChips.push({ key: "category", label: category, clear: { category: "" } });
  if (location) activeChips.push({ key: "location", label: location, clear: { location: "" } });
  if (type) activeChips.push({ key: "type", label: type, clear: { type: "" } });
  if (experience) activeChips.push({ key: "experience", label: experience, clear: { experience: "" } });
  if (minSalary) {
    const label = SALARY_FILTER_OPTIONS.find((o) => o.value === minSalary)?.label || minSalary;
    activeChips.push({ key: "minSalary", label: `Maosh: ${label}`, clear: { minSalary: "" } });
  }

  const activeCount = activeChips.length;

  return (
    <div className="jobs-page">
      <div className="jobs-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Navigatsiya">
            <Link to="/">Bosh sahifa</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Ish o'rinlari</span>
          </nav>
          <h1>Ish o'rinlari</h1>
          <p>O'zingizga mos ishni toping — qidiruv va filtrlar bilan imkoniyatlarni toraytiring.</p>

          <form className="jobs-search" onSubmit={handleSearchSubmit} role="search">
            <div className="jobs-search-field">
              <Search size={18} className="jobs-search-icon" aria-hidden="true" />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Lavozim, kompaniya yoki kalit so'z"
                aria-label="Ish qidirish"
                maxLength={80}
              />
              {searchInput && (
                <button
                  type="button"
                  className="jobs-search-clear"
                  onClick={() => {
                    setSearchInput("");
                    if (search) applyFilter({ search: "" });
                  }}
                  aria-label="Qidiruvni tozalash"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-primary">
              Qidirish
            </button>
          </form>
        </div>
      </div>

      <div className="container jobs-layout">
        <aside className={`jobs-sidebar card${filtersOpen ? " is-open" : ""}`} aria-label="Filtrlar">
          <div className="sidebar-head">
            <h2>
              <SlidersHorizontal size={17} aria-hidden="true" /> Filtrlar
            </h2>
            <button
              type="button"
              className="icon-btn sidebar-close"
              onClick={() => setFiltersOpen(false)}
              aria-label="Filtrlarni yopish"
            >
              <X size={18} />
            </button>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Yo'nalish</h3>
            <div className="filter-cat-list">
              <button
                type="button"
                className={`filter-cat${category === "" ? " is-active" : ""}`}
                onClick={() => applyFilter({ category: "" })}
                aria-pressed={category === ""}
              >
                <span className="filter-radio" aria-hidden="true" />
                <span className="filter-cat-name">Barcha yo'nalishlar</span>
              </button>
              {CATEGORIES.map((item) => {
                const count = meta?.categoryCounts?.[item];
                return (
                  <button
                    key={item}
                    type="button"
                    className={`filter-cat${category === item ? " is-active" : ""}`}
                    onClick={() => applyFilter({ category: category === item ? "" : item })}
                    aria-pressed={category === item}
                  >
                    <span className="filter-radio" aria-hidden="true" />
                    <span className="filter-cat-name">{item}</span>
                    {typeof count === "number" && <span className="filter-count">{count}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Hudud</h3>
            <select
              className="select"
              value={location}
              onChange={(event) => applyFilter({ location: event.target.value })}
              aria-label="Hudud bo'yicha filtr"
            >
              <option value="">Butun O'zbekiston</option>
              {LOCATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Bandlik turi</h3>
            <div className="filter-pills">
              {EMPLOYMENT_TYPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-pill${type === item ? " is-active" : ""}`}
                  onClick={() => applyFilter({ type: type === item ? "" : item })}
                  aria-pressed={type === item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Tajriba</h3>
            <select
              className="select"
              value={experience}
              onChange={(event) => applyFilter({ experience: event.target.value })}
              aria-label="Tajriba bo'yicha filtr"
            >
              <option value="">Farqi yo'q</option>
              {EXPERIENCE_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Minimal maosh</h3>
            <select
              className="select"
              value={minSalary}
              onChange={(event) => applyFilter({ minSalary: event.target.value })}
              aria-label="Minimal maosh bo'yicha filtr"
            >
              {SALARY_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {activeCount > 0 && (
            <button type="button" className="btn btn-secondary btn-block sidebar-reset" onClick={clearAll}>
              <RotateCcw size={16} aria-hidden="true" />
              Filtrlarni tozalash
            </button>
          )}
        </aside>

        <div className="jobs-results" ref={resultsRef}>
          <div className="results-bar">
            <div className="results-count" aria-live="polite">
              {loading ? (
                "Qidirilmoqda..."
              ) : error ? (
                "Xatolik yuz berdi"
              ) : (
                <>
                  <strong>{data.total}</strong> ta ish o'rni topildi
                </>
              )}
            </div>
            <div className="results-tools">
              <button
                type="button"
                className="btn btn-secondary btn-sm filters-toggle"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                Filtrlar
                {activeCount > 0 && <span className="count-dot">{activeCount}</span>}
              </button>
              <label className="sort-select">
                <span className="sort-label">Saralash:</span>
                <select
                  className="select select-sm"
                  value={sort}
                  onChange={(event) => applyFilter({ sort: event.target.value })}
                  aria-label="Saralash tartibi"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="active-chips">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="active-chip"
                  onClick={() => applyFilter(chip.clear)}
                  aria-label={`${chip.label} filtrini olib tashlash`}
                >
                  {chip.label}
                  <X size={14} aria-hidden="true" />
                </button>
              ))}
              <button type="button" className="active-clear" onClick={clearAll}>
                Barchasini tozalash
              </button>
            </div>
          )}

          {error ? (
            <Notice
              type="error"
              title="E'lonlarni yuklab bo'lmadi"
              action={
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
                  Qayta urinish
                </button>
              }
            >
              {error}
            </Notice>
          ) : loading ? (
            <div className="jobs-list">
              {Array.from({ length: 4 }).map((_, index) => (
                <ListSkeleton key={index} />
              ))}
            </div>
          ) : data.items.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Hech narsa topilmadi"
              text="So'rovingizga mos faol e'lon topilmadi. Filtrlarni yengillashtirib yoki boshqa kalit so'z bilan qayta urinib ko'ring."
              action={
                activeCount > 0 ? (
                  <button type="button" className="btn btn-primary" onClick={clearAll}>
                    <RotateCcw size={16} aria-hidden="true" />
                    Filtrlarni tozalash
                  </button>
                ) : (
                  <Link to="/" className="btn btn-secondary">
                    Bosh sahifaga qaytish
                  </Link>
                )
              }
            />
          ) : (
            <div className="jobs-list">
              {data.items.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          {!loading && !error && (
            <Pagination page={data.page} pages={data.pages} onChange={goToPage} />
          )}
        </div>
      </div>
    </div>
  );
}
