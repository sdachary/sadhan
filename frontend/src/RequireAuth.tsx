import { Navigate, useLocation } from "react-router-dom";
import { getSadhanToken } from "@/lib/db/supabase";

const PUBLIC_PATHS = ["/", "/login", "/register", "/reset-password", "/verify-email", "/privacy", "/terms", "/security", "/guide", "/auth/v2/session"];

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (PUBLIC_PATHS.includes(location.pathname)) return <>{children}</>;
  if (!getSadhanToken()) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <>{children}</>;
}
