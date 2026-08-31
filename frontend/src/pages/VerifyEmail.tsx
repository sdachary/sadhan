
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { MailCheck, Loader2, AlarmClock, ShieldAlert, ShieldX, CheckCircle2, Send } from "lucide-react";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState("");

  const verified = params.get("verified") === "1";
  const linkError = params.get("error");

  useEffect(() => {
    // If we arrived from an email link with a success/error state, and the user is
    // now verified, offer a path to continue.
    if (verified) {
      const t = setTimeout(() => navigate("/dashboard"), 4000);
      return () => clearTimeout(t);
    }
  }, [verified, navigate]);

  const handleResend = async () => {
    setResending(true);
    setError("");
    try {
      const res = await fetch("/api/auth/send-verification", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to resend");
        return;
      }
      setResent(true);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setResending(false);
    }
  };

  // Success state reached via email link
  if (verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="w-full max-w-md bg-muted border border-border rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Email Verified!</h1>
          <p className="text-muted-foreground mb-6">Your email is now verified. Redirecting to your dashboard...</p>
          <button onClick={() => navigate("/dashboard")} className="w-full py-3 rounded-lg bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition-colors">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Error state reached via expired/invalid link
  if (linkError) {
    const messages: Record<string, { title: string; hint: string; icon: any }> = {
      expired: { title: "Link Expired", hint: "Request a new verification email below.", icon: <AlarmClock className="w-8 h-8 text-amber-500" /> },
      used: { title: "Already Verified", hint: "This link was already used. If your email is verified you can sign in.", icon: <CheckCircle2 className="w-8 h-8 text-emerald-500" /> },
      invalid: { title: "Invalid Link", hint: "This verification link isn't recognized. Request a new one below.", icon: <ShieldX className="w-8 h-8 text-red-500" /> },
      missing: { title: "Missing Link", hint: "No verification link found.", icon: <ShieldAlert className="w-8 h-8 text-red-500" /> },
      server: { title: "Something Went Wrong", hint: "We couldn't verify your email right now. Try again in a moment.", icon: <ShieldAlert className="w-8 h-8 text-red-500" /> },
    };
    const m = messages[linkError] || messages.server;
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="w-full max-w-md bg-muted border border-border rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            {m.icon}
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">{m.title}</h1>
          <p className="text-muted-foreground mb-6">{m.hint}</p>
          <Link to="/login" className="block w-full py-3 rounded-lg bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition-colors">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  // Pending state — reached right after signup
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md bg-muted border border-border rounded-xl p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <MailCheck className="w-8 h-8 text-accent" />
        </div>
        {resent ? (
          <>
            <h1 className="text-2xl font-bold text-foreground mb-2">Email Sent!</h1>
            <p className="text-muted-foreground mb-6">A fresh verification link is on its way to your inbox.</p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-foreground mb-2">Verify Your Email</h1>
            <p className="text-muted-foreground mb-6">We sent a verification link to your inbox. Open it to confirm your email address.</p>
          </>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm font-mono">
            {error}
          </div>
        )}

        <button
          onClick={handleResend}
          disabled={resending || resent}
          className="w-full py-3 rounded-lg bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {resending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {resending ? "Sending..." : resent ? "Email sent" : "Resend verification email"}
        </button>

        <Link to="/dashboard" className="inline-block mt-4 text-sm text-muted-foreground hover:text-accent transition-colors">
          Skip for now
        </Link>
      </div>
    </div>
  );
}
