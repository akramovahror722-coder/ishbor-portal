import { Link } from "react-router-dom";

export function LogoMark({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="IshBor belgisi"
      className="logo-mark"
    >
      <defs>
        <linearGradient id="ib-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5470f8" />
          <stop offset="1" stopColor="#2743c4" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17" fill="url(#ib-logo-grad)" />
      <rect x="17" y="25" width="30" height="21" rx="6" fill="#ffffff" />
      <path
        d="M25 25v-3.5c0-2.5 2-4.5 4.5-4.5h5c2.5 0 4.5 2 4.5 4.5V25"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="28" y="32.5" width="8" height="6" rx="2" fill="#ffb020" />
    </svg>
  );
}

export default function Logo({ to = "/", onClick, size = 36, showText = true }) {
  return (
    <Link to={to} className="logo" onClick={onClick} aria-label="IshBor — bosh sahifa">
      <LogoMark size={size} />
      {showText && (
        <span className="logo-text" aria-hidden="true">
          Ish<span>Bor</span>
        </span>
      )}
    </Link>
  );
}
