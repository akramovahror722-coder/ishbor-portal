import { ChevronLeft, ChevronRight } from "lucide-react";

function buildPageItems(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);

  const items = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);

  if (start > 2) items.push("ellipsis-start");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < pages - 1) items.push("ellipsis-end");
  items.push(pages);
  return items;
}

export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Sahifalar bo'yicha navigatsiya">
      <button
        type="button"
        className="page-btn page-btn-nav"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Oldingi sahifa"
      >
        <ChevronLeft size={18} aria-hidden="true" />
        <span className="page-nav-text">Oldingi</span>
      </button>

      <div className="page-numbers">
        {buildPageItems(page, pages).map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              className={`page-btn${item === page ? " is-active" : ""}`}
              onClick={() => item !== page && onChange(item)}
              aria-label={`${item}-sahifa`}
              aria-current={item === page ? "page" : undefined}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="page-ellipsis" aria-hidden="true">
              …
            </span>
          )
        )}
      </div>

      <button
        type="button"
        className="page-btn page-btn-nav"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Keyingi sahifa"
      >
        <span className="page-nav-text">Keyingi</span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
