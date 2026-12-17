// Email OTP entry — the six-digit code sadhan emails on sign-in.
// Shared by the login and register pages: both prove the same thing (that the
// address belongs to the person at the keyboard) and differ only in the name.
import { useEffect, useState } from "react";

const RESEND_SECONDS = 60;

interface OtpFormProps {
  email: string;
  name?: string;
  onVerified: (user: { id: string; email: string; name?: string }) => void;
  onBack?: () => void;
}

export default function OtpForm({ email, name, onVerified, onBack }: OtpFormProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, name }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "That code is not right.");
        setLoading(false);
        return;
      }

      onVerified(data.user);
    } catch {
      setError("Network error. Try again.");
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || "Could not send a new code.");
        return;
      }
      setNotice("A new code is on its way.");
      setSecondsLeft(RESEND_SECONDS);
    } catch {
      setError("Network error. Try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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

      <div className="mb-4">
        <label htmlFor="otp-code" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">
          Six-digit code
        </label>
        <input
          id="otp-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground text-center text-2xl tracking-[0.5em]"
          placeholder="000000"
          required
        />
        <p className="mt-2 text-xs text-muted-foreground">Sent to {email}. It expires in 10 minutes.</p>
      </div>

      <button
        type="submit"
        disabled={loading || code.length !== 6}
        className="w-full bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
      >
        {loading ? "Verifying..." : "Verify and continue"}
      </button>

      <div className="flex items-center justify-between mt-4">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="text-sm font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            Use another email
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={handleResend}
          disabled={secondsLeft > 0}
          className="text-[10px] font-mono uppercase tracking-wider text-accent hover:underline disabled:text-muted-foreground disabled:no-underline"
        >
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend code"}
        </button>
      </div>
    </form>
  );
}
