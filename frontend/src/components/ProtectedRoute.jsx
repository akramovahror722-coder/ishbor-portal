import { Navigate, useLocation } from "react-router-dom";
import { PageLoader } from "./ui.jsx";
import { homeFor, useAuth } from "../lib/auth.jsx";

export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <PageLoader label="Hisobingiz tekshirilmoqda..." />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return children;
}

export function RequireRole({ role, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <PageLoader label="Hisobingiz tekshirilmoqda..." />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (user.role !== role) {
    return <Navigate to={homeFor(user)} replace />;
  }
  return children;
}
