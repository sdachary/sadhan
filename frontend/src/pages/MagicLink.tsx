// Landing page for the emailed sign-in link (/auth/link?token=...).
// The token is exchanged for a session once; a second visit fails.
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, ShieldX, CheckCircle2 } from "lucide-react";

const AUTHED_FLAG = 'sadhan_authed';
const USER_KEY = 'sadhan_user';

export default function MagicLink() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"working" | "ok" | "error">("working");
  const [message, setMessage] = useState("");
  const exchanged = useRef(false);

  useEffect(() => {
    if (exchanged.current) return;
    exchanged.current = true;

    const token = params.get("token");
    if (!token) {
      setStatus("error");
      setMessage("This link is missing its sign-in token.");
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/auth/magic-link/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();

        if (!res.ok) {
          setStatus("error");
          setMessage(data.message || "That link is invalid or has expired.");
          return;
        }

        localStorage.setItem(AUTHED_FLAG, '1');
        localStorage.setItem(USER_KEY, JSON.stringify({ id: data.user.id, email: data.user.email, name: data.user.name }));
        // The token is spent — take it out of the address bar and the history.
        window.history.replaceState(null, '', "/auth/link");
        setStatus("ok");
        setTimeout(() => { window.location.href = "/dashboard"; }, 1200);
      } catch {
        setStatus("error");
        setMessage("Network error. Try again.");
      }
    })();
  }, [params]);

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="w-full max-w-md bg-muted border border-border rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <ShieldX className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Link not valid</h1>
          <p className="text-muted-foreground mb-6">{message}</p>
          <Link to="/login" className="block w-full py-3 rounded-lg bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition-colors">
            Sign in with a code
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md bg-muted border border-border rounded-xl p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          {status === "ok"
            ? <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            : <Loader2 className="w-8 h-8 text-accent animate-spin" />}
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {status === "ok" ? "Signed in" : "Signing you in..."}
        </h1>
        <p className="text-muted-foreground">
          {status === "ok" ? "Redirecting to your dashboard..." : "One moment while we check your link."}
        </p>
      </div>
    </div>
  );
}
