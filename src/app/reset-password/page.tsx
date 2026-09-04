"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export default function ResetPassword() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("token");
  });

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must contain at least one uppercase letter and one number");
      return;
    }

    if (!resetToken) {
      setError("Invalid or expired reset link. Please request a new one.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${resetToken}`,
        },
        body: JSON.stringify({ newPassword: password }),
      });
      const data = await res.json();

      setLoading(false);
      if (!res.ok) {
        setError(data.message || data.error || "Failed to reset password");
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/login"), 3000);
      }
    } catch (err: any) {
      setError(err.message || "Failed to reset password");
      setLoading(false);
    }
  };

  if (typeof window === "undefined") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-foreground font-mono uppercase tracking-widest text-sm">Verifying...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md">
        <Link 
          href="/login" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm font-mono uppercase tracking-widest">Back to Login</span>
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Lock size={24} className="text-accent" />
            <span className="text-2xl text-display font-bold text-foreground">Set New Password</span>
          </div>
          <p className="text-muted-foreground">Choose a secure password for your account</p>
        </div>

        <div className="bg-muted border border-border rounded-xl p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm font-mono">
              {error}
            </div>
          )}

          {success ? (
            <div className="text-center">
              <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-lg mb-6 text-sm font-mono">
                Password updated successfully! Redirecting to login...
              </div>
              <Link 
                href="/login"
                className="text-accent hover:underline font-mono uppercase tracking-widest text-sm"
              >
                Go to Login Now
              </Link>
            </div>
          ) : resetToken ? (
            <form onSubmit={handleReset}>
              <div className="mb-4">
                <label htmlFor="pass" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">New Password</label>
                <input
                  id="pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="mb-6">
                <label htmlFor="confirm" className="block text-sm font-mono uppercase tracking-widest text-muted-foreground mb-2">Confirm Password</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground mb-4">Invalid or expired reset link.</p>
              <Link 
                href="/login" 
                className="text-accent hover:underline font-mono uppercase tracking-widest text-sm"
              >
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
