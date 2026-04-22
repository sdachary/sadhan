"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Terminal, ArrowLeft, Lock } from "lucide-react";

let supabase: SupabaseClient | null = null;

function getSupabaseClient() {
  if (supabase) return supabase;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { flowType: "pkce" }
  });
  return supabase;
}

export default function ResetPassword() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialCheck, setInitialCheck] = useState(true);

  useEffect(() => {
    const handleAuth = async () => {
      const client = getSupabaseClient();
      if (!client) {
        setInitialCheck(false);
        return;
      }

      const query = new URLSearchParams(window.location.search);
      const code = query.get('code');
      
      if (code) {
        // Check if we already have a session to avoid double-exchange error
        const { data: { session: existingSession } } = await client.auth.getSession();
        
        if (!existingSession) {
          const { data, error } = await client.auth.exchangeCodeForSession(code);
          if (error) {
            // Re-check session, maybe it was exchanged in a parallel effect run
            const { data: { session: retrySession } } = await client.auth.getSession();
            if (!retrySession) {
              setError("Invalid or expired reset link. Please request a new one.");
            } else {
              // We have a session now, set the cookie
              document.cookie = `sb-access-token=${retrySession.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;
            }
          } else if (data.session) {
            // Success, set the cookie
            document.cookie = `sb-access-token=${data.session.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;
          }
        } else {
          // Already have a session, ensure cookie is set
          document.cookie = `sb-access-token=${existingSession.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;
        }
        
        // Remove code from URL
        router.replace('/reset-password');
      }
      
      setInitialCheck(false);
    };
    handleAuth();
  }, [router]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setError("Configuration error.");
      return;
    }

    setError("");
    setLoading(true);

    const { error: err } = await client.auth.updateUser({
      password: password
    });

    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    }
  };

  if (initialCheck) {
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
          ) : (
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
          )}
        </div>
      </div>
    </div>
  );
}
