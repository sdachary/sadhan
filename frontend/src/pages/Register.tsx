
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

const TOKEN_KEY = 'sadhan_token';
const USER_KEY = 'sadhan_user';

export default function Register() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [success] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Honeypot: bots fill the hidden #website field — fake success, no API call.
    if ((e.target as HTMLFormElement).website?.value) {
      navigate("/verify-email");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 || data.message?.toLowerCase().includes('already')) {
          navigate(`/login?email=${encodeURIComponent(email)}`);
          return;
        }
        setError(data.message || data.error?.message || "Registration failed");
        setLoading(false);
        return;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify({ id: data.user.id, email: data.user.email, name: data.user.name }));

      document.cookie = `sadhan_token=${data.token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;

      navigate("/verify-email");
    } catch (err: any) {
      setError(err.message || "Registration failed");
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
            <h1 className="text-2xl text-display font-bold text-foreground">Sadhan</h1>
          </div>
          <p className="text-muted-foreground">Create your account</p>
        </div>

        <div className="bg-muted border border-border rounded-xl p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm font-mono">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg mb-4 text-sm font-mono">
              Account created! Redirecting to dashboard...
            </div>
          )}

          <form onSubmit={handleRegister}>
            <input
              type="text"
              name="website"
              autoComplete="off"
              tabIndex={-1}
              aria-hidden="true"
              className="opacity-0 absolute h-1 w-1 left-[-9999px]"
            />
            <div className="mb-4">
              <label htmlFor="name" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">Full Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                placeholder="John Doe"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="reg-email" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">Email</label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                placeholder="you@email.com"
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="reg-password" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">Password</label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                placeholder="Min 6 characters"
                minLength={6}
                required
              />
            </div>

            <div className="mb-6">
              <label htmlFor="confirm-password" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">Confirm Password</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
            >
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
