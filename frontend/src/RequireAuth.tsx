import { Navigate, useLocation } from "react-router-dom";

const PUBLIC_PATHS = ["/", "/login", "/register", "/reset-password", "/verify-email", "/privacy", "/terms", "/security", "/guide", "/auth/v2/session"];

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (PUBLIC_PATHS.includes(location.pathname)) return <>{children}</>;
  // ponytail: login-state flag only — the session itself is the httpOnly cookie.
  if (localStorage.getItem('sadhan_authed') !== '1') {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <>{children}</>;
}
