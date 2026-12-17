
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import OtpForm from "@/components/OtpForm";

const AUTHED_FLAG = 'sadhan_authed';
const USER_KEY = 'sadhan_user';

function redirectTarget(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('redirect') || '/dashboard';
}

export default function LoginPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(redirectTarget());
    }
  }, [user, navigate]);

  const handleVerified = (signedIn: { id: string; email: string; name?: string }) => {
    // ponytail: session lives in the backend-set httpOnly cookie — never mirror it here.
    localStorage.setItem(AUTHED_FLAG, '1');
    localStorage.setItem(USER_KEY, JSON.stringify({ id: signedIn.id, email: signedIn.email, name: signedIn.name }));
    window.location.href = redirectTarget();
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    // Honeypot: bots fill the hidden #website field — fake success, no API call.
    if ((e.target as HTMLFormElement).website?.value) {
      setStep("code");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, app: 'sadhan' }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Could not send the code.");
        setLoading(false);
        return;
      }

      setStep("code");
      setLoading(false);
    } catch {
      setError("Network error. Try again.");
      setLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/magic-link/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, app: 'sadhan' }),
      });
      const data = await res.json();

      setLoading(false);
      if (!res.ok) {
        setError(data.message || "Could not send the sign-in link.");
        return;
      }
      setNotice("Check your inbox — if the address has an account, a sign-in link is on its way.");
    } catch {
      setError("Network error. Try again.");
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
            <img src="/brand-mark.png" alt="Sadhan" className="w-9 h-9 rounded-xl shadow-sm" />
            <span className="text-2xl text-display font-bold text-foreground">Sadhan</span>
          </div>
          <p className="text-muted-foreground">
            {step === "code" ? "Enter the code we emailed you" : "Sign in without a password"}
          </p>
        </div>

        <div className="bg-muted border border-border rounded-xl p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm font-mono">
              {error}
            </div>
          )}

          {notice && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-lg mb-4 text-sm font-mono">
              {notice}
            </div>
          )}

          {step === "code" ? (
            <OtpForm email={email} onVerified={handleVerified} onBack={() => setStep("email")} />
          ) : (
            <form onSubmit={handleRequestCode}>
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
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                  placeholder="you@email.com"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
              >
                {loading ? "Sending..." : "Send sign-in code"}
              </button>

              <button
                type="button"
                onClick={handleMagicLink}
                disabled={loading || !email}
                className="w-full mt-4 text-sm font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
              >
                Email me a sign-in link instead
              </button>
            </form>
          )}

          {step === "email" && (
            <p className="text-center mt-6 text-sm text-muted-foreground">
              New here?{" "}
              <Link to="/register" className="text-accent hover:underline">
                Create account
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
