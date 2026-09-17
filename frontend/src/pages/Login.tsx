
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

const TOKEN_KEY = 'sadhan_token';
const USER_KEY = 'sadhan_user';

function useUrlParams() {
  if (typeof window === 'undefined') return { email: '' };
  const p = new URLSearchParams(window.location.search);
  return { email: p.get('email') || '' };
}

export default function LoginPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const init = useUrlParams();
  const [email, setEmail] = useState(init.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (user) {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/dashboard';
      navigate(redirect);
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Honeypot: bots fill the hidden #website field — fake success, no API call.
    if ((e.target as HTMLFormElement).website?.value) {
      setSuccessMsg("You are logged in.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error?.message || "Invalid email or password");
        setLoading(false);
        return;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify({ id: data.user.id, email: data.user.email, name: data.user.name }));
      document.cookie = `sadhan_token=${data.token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;

      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/dashboard';
      window.location.href = redirect;
    } catch (err: any) {
      setError(err.message || "Login failed");
      setLoading(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    // Honeypot: bots fill the hidden #website field — fake success, no API call.
    if ((e.target as HTMLFormElement).website?.value) {
      setSuccessMsg("Reset link sent if account exists.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      setLoading(false);
      if (!res.ok) {
        setError(data.message || data.error?.message || "Failed to send reset email");
      } else {
        setSuccessMsg("Reset link sent! Please check your inbox.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to send reset email");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md">
        <Link 
           to="/" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm font-mono uppercase tracking-widest">Back</span>
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-white font-bold shadow-sm">
              U
            </div>
            <span className="text-2xl text-display font-bold text-foreground">Sadhan</span>
          </div>
          <p className="text-muted-foreground">
            {mode === "login" ? "Sign in to your account" : "Reset your password"}
          </p>
        </div>

        <div className="bg-muted border border-border rounded-xl p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm font-mono">
              {error}
            </div>
          )}
          
          {successMsg && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-lg mb-4 text-sm font-mono">
              {successMsg}
            </div>
          )}

          <form onSubmit={mode === "login" ? handleLogin : handleResetRequest}>
            <input
              type="text"
              name="website"
              autoComplete="off"
              tabIndex={-1}
              aria-hidden="true"
              className="opacity-0 absolute h-1 w-1 left-[-9999px]"
            />
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                placeholder="you@email.com"
                required
              />
            </div>

            {mode === "login" && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="password" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground">Password</label>
                  <button 
                    type="button" 
                    onClick={() => setMode("forgot")}
                    className="text-[10px] font-mono uppercase tracking-wider text-accent hover:underline"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground pr-10"
                    placeholder="••••••••"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
            >
              {loading 
                ? (mode === "login" ? "Signing in..." : "Sending...") 
                : (mode === "login" ? "Sign In" : "Send Reset Link")
              }
            </button>
            
            {mode === "forgot" && (
              <button 
                type="button"
                onClick={() => setMode("login")}
                className="w-full mt-4 text-sm font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                Back to login
              </button>
            )}
          </form>

          <p className="text-center mt-6 text-sm text-muted-foreground">
            New here?{" "}
            <Link to="/register" className="text-accent hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
