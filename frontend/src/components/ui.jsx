import { AlertCircle, Loader2 } from "lucide-react";
import { hashString, initialsOf } from "../lib/format.js";
import { STATUS_META } from "../lib/catalog.js";

export function Spinner({ size = 18, className = "" }) {
  return <Loader2 size={size} className={`spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = "Yuklanmoqda..." }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <Spinner size={30} />
      <span>{label}</span>
    </div>
  );
}

export function Avatar({ name, size = 44, className = "" }) {
  const variant = hashString(name) % 6;
  return (
    <span
      className={`avatar avatar-c${variant} ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

export function CompanyLogo({ name, size = 48, className = "" }) {
  const variant = hashString(name) % 8;
  return (
    <span
      className={`company-logo company-logo-c${variant} ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.34), borderRadius: Math.round(size * 0.28) }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

export function StatusBadge({ status, className = "" }) {
  const meta = STATUS_META[status] || { label: status, className: "badge badge-gray", icon: AlertCircle };
  const Icon = meta.icon;
  return (
    <span className={`${meta.className} ${className}`}>
      {Icon && <Icon size={13} aria-hidden="true" />}
      {meta.label}
    </span>
  );
}

export function Field({ label, htmlFor, error, hint, required, children, className = "" }) {
  return (
    <div className={`field ${error ? "field-invalid" : ""} ${className}`}>
      {label && (
        <label className="field-label" htmlFor={htmlFor}>
          {label}
          {required && (
            <span className="req" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error" id={`${htmlFor}-error`} role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="field-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Notice({ type = "info", icon: Icon, title, children, className = "", action }) {
  return (
    <div className={`notice notice-${type} ${className}`} role={type === "error" ? "alert" : undefined}>
      {Icon && <Icon size={20} className="notice-icon" aria-hidden="true" />}
      <div className="notice-body">
        {title && <strong className="notice-title">{title}</strong>}
        {children && <div className="notice-text">{children}</div>}
      </div>
      {action && <div className="notice-action">{action}</div>}
    </div>
  );
}

export function Skeleton({ width, height = 16, radius = 8, className = "", style }) {
  return (
    <span
      className={`skeleton ${className}`}
      style={{ display: "block", width: width ?? "100%", height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}
