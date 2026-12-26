import { Link } from "react-router-dom";
import { Heart, Mail, ShieldCheck } from "lucide-react";
import Logo from "./Logo.jsx";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>
              IshBor — O'zbekistondagi zamonaviy ish e'lonlari portali. Ish qidiruvchilar uchun qulay
              qidiruv, ish beruvchilar uchun esa munosib nomzodlarni tez topish imkoniyati.
            </p>
            <div className="footer-trust">
              <span>
                <ShieldCheck size={16} aria-hidden="true" /> Ma'lumotlaringiz ishonchli saqlanadi
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h3>Ish qidiruvchilar uchun</h3>
            <ul>
              <li>
                <Link to="/jobs">Ish o'rinlari</Link>
              </li>
              <li>
                <Link to="/dashboard">Arizalarim</Link>
              </li>
              <li>
                <Link to="/dashboard?tab=saved">Saqlangan e'lonlar</Link>
              </li>
              <li>
                <Link to="/profile">Profilni to'ldirish</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Ish beruvchilar uchun</h3>
            <ul>
              <li>
                <Link to="/register?role=employer">Hisob yaratish</Link>
              </li>
              <li>
                <Link to="/employer/jobs/new">E'lon joylash</Link>
              </li>
              <li>
                <Link to="/employer">Ish beruvchi kabineti</Link>
              </li>
              <li>
                <Link to="/profile">Kompaniya profili</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Yordam</h3>
            <ul>
              <li>
                <Link to="/forgot-password">Parolni tiklash</Link>
              </li>
              <li>
                <Link to="/login">Hisobga kirish</Link>
              </li>
              <li>
                <Link to="/#qanday-ishlaydi">Qanday ishlaydi?</Link>
              </li>
              <li>
                <Link to="/#savollar">Ko'p so'raladigan savollar</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} IshBor. Barcha huquqlar himoyalangan.
          </span>
          <span className="footer-made">
            O'zbekistonda <Heart size={14} aria-hidden="true" /> bilan yaratilgan
          </span>
        </div>
      </div>
    </footer>
  );
}
