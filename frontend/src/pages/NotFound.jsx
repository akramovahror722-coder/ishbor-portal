import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, Compass, Home as HomeIcon, Search } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    document.title = "Sahifa topilmadi — IshBor";
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    const term = keyword.trim();
    navigate(term ? `/jobs?search=${encodeURIComponent(term)}` : "/jobs");
  }

  return (
    <div className="notfound-page">
      <div className="container notfound-inner">
        <div className="notfound-art" aria-hidden="true">
          <span className="notfound-code">404</span>
          <span className="notfound-bubble notfound-bubble-1">
            <Compass size={26} />
          </span>
          <span className="notfound-bubble notfound-bubble-2">
            <Briefcase size={22} />
          </span>
          <span className="notfound-dot notfound-dot-1" />
          <span className="notfound-dot notfound-dot-2" />
        </div>

        <h1>Kechirasiz, bu sahifa topilmadi</h1>
        <p>
          Siz izlagan sahifa o'chirilgan, nomi o'zgargan yoki manzil noto'g'ri kiritilgan bo'lishi mumkin.
          Lekin xafa bo'lmang — sizga mos ish o'rni albatta topiladi!
        </p>

        <form className="notfound-search" onSubmit={handleSearch} role="search">
          <div className="jobs-search-field">
            <Search size={18} className="jobs-search-icon" aria-hidden="true" />
            <input
              type="text"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Lavozim yoki kalit so'z bilan qidiring"
              aria-label="Ish qidirish"
              maxLength={80}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Qidirish
          </button>
        </form>

        <div className="notfound-actions">
          <Link to="/" className="btn btn-secondary">
            <HomeIcon size={17} aria-hidden="true" />
            Bosh sahifa
          </Link>
          <Link to="/jobs" className="btn btn-primary">
            Barcha ish o'rinlari <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
