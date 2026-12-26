import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import Logo from "./Logo.jsx";
import { Avatar } from "./ui.jsx";
import { homeFor, useAuth } from "../lib/auth.jsx";
import { useToast } from "../lib/toast.jsx";

function SectionLink({ id, children, onNavigate }) {
  const location = useLocation();

  const handleClick = (event) => {
    onNavigate?.();
    if (location.pathname === "/" && location.hash === `#${id}`) {
      event.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <Link to={`/#${id}`} className="nav-link" onClick={handleClick}>
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { user, ready, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sahifa o'zgarganda menyularni yopamiz.
  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const handlePointer = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [dropdownOpen]);

  // Mobil menyu ochiqligida Escape bilan yopish.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [menuOpen]);

  async function handleLogout() {
    setDropdownOpen(false);
    setMenuOpen(false);
    await logout();
    toast.info("Hisobingizdan muvaffaqiyatli chiqdingiz.");
    navigate("/");
  }

  const firstName = user?.name ? user.name.split(" ")[0] : "";
  const roleLabel = user?.role === "employer" ? "Ish beruvchi" : "Ish qidiruvchi";
  const navLinkClass = ({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo onClick={() => setMenuOpen(false)} />

        <nav className="nav-links" aria-label="Asosiy menyu">
          <NavLink to="/" end className={navLinkClass}>
            Bosh sahifa
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass}>
            Ish o'rinlari
          </NavLink>
          <SectionLink id="kategoriyalar">Kategoriyalar</SectionLink>
          <SectionLink id="qanday-ishlaydi">Qanday ishlaydi?</SectionLink>
        </nav>

        <div className="nav-actions">
          {!ready ? (
            <span className="nav-auth-skeleton" aria-hidden="true" />
          ) : user ? (
            <>
              {user.role === "employer" && (
                <Link to="/employer/jobs/new" className="btn btn-primary btn-sm nav-create-btn">
                  <Plus size={17} aria-hidden="true" />
                  E'lon joylash
                </Link>
              )}
              <div className="user-menu" ref={dropdownRef}>
                <button
                  type="button"
                  className="user-menu-btn"
                  onClick={() => setDropdownOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                >
                  <Avatar name={user.name} size={34} />
                  <span className="user-menu-name">{firstName}</span>
                  <ChevronDown size={16} className={dropdownOpen ? "rot-180" : ""} aria-hidden="true" />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown" role="menu">
                    <div className="user-dropdown-head">
                      <Avatar name={user.name} size={40} />
                      <div className="user-dropdown-id">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                        <em className="role-tag">{roleLabel}</em>
                      </div>
                    </div>
                    <div className="user-dropdown-links">
                      <Link to={homeFor(user)} className="dropdown-item" role="menuitem">
                        <LayoutDashboard size={17} aria-hidden="true" />
                        Kabinet
                      </Link>
                      <Link to="/profile" className="dropdown-item" role="menuitem">
                        <Settings size={17} aria-hidden="true" />
                        Profil sozlamalari
                      </Link>
                      <button type="button" className="dropdown-item dropdown-item-danger" onClick={handleLogout} role="menuitem">
                        <LogOut size={17} aria-hidden="true" />
                        Chiqish
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost nav-login-btn">
                Kirish
              </Link>
              <Link to="/register" className="btn btn-primary">
                Ro'yxatdan o'tish
              </Link>
            </>
          )}

          <button
            type="button"
            className="nav-burger"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Menyuni yopish" : "Menyuni ochish"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="container mobile-menu-inner">
            <nav className="mobile-links" aria-label="Mobil menyu">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
                Bosh sahifa
              </NavLink>
              <NavLink to="/jobs" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                Ish o'rinlari
              </NavLink>
              <SectionLink id="kategoriyalar" onNavigate={() => setMenuOpen(false)}>
                Kategoriyalar
              </SectionLink>
              <SectionLink id="qanday-ishlaydi" onNavigate={() => setMenuOpen(false)}>
                Qanday ishlaydi?
              </SectionLink>
            </nav>

            <div className="mobile-auth">
              {user ? (
                <>
                  <div className="mobile-user">
                    <Avatar name={user.name} size={40} />
                    <div>
                      <strong>{user.name}</strong>
                      <span>{roleLabel}</span>
                    </div>
                  </div>
                  <Link
                    to={homeFor(user)}
                    className="btn btn-secondary btn-block"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={17} aria-hidden="true" />
                    Kabinetim
                  </Link>
                  {user.role === "employer" && (
                    <Link
                      to="/employer/jobs/new"
                      className="btn btn-primary btn-block"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Plus size={17} aria-hidden="true" />
                      E'lon joylash
                    </Link>
                  )}
                  <Link to="/profile" className="btn btn-secondary btn-block" onClick={() => setMenuOpen(false)}>
                    <Settings size={17} aria-hidden="true" />
                    Profil sozlamalari
                  </Link>
                  <button type="button" className="btn btn-ghost btn-block" onClick={handleLogout}>
                    <LogOut size={17} aria-hidden="true" />
                    Chiqish
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary btn-block" onClick={() => setMenuOpen(false)}>
                    <UserRound size={17} aria-hidden="true" />
                    Kirish
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-block" onClick={() => setMenuOpen(false)}>
                    <Briefcase size={17} aria-hidden="true" />
                    Ro'yxatdan o'tish
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
