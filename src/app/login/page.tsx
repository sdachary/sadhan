"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, Mail, Lock, Loader2, CheckCircle2, AlertTriangle, ArrowLeft } from "lucide-react";
import { getSupabaseClient } from "@/lib/db/supabase";
import { useAuth } from "@/components/providers/AuthProvider";

function useUrlParams() {
  if (typeof window === 'undefined') return { email: '', linking: false };
  const p = new URLSearchParams(window.location.search);
  return { email: p.get('email') || '', linking: p.get('linking') === 'true' };
}

export default function LoginPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const init = useUrlParams();
  const [email, setEmail] = useState(init.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">(init.linking ? "login" : "login");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [linking, setLinking] = useState(init.linking);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (user) {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/dashboard';
      router.push(redirect);
    }
  }, [user, router]);

  async function linkProfile() {
    const client = getSupabaseClient();
    if (!client) return;
    const { data: { session } } = await client.auth.getSession();
    if (!session) return;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    try {
      await fetch(`${supabaseUrl}/functions/v1/link-app-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ app: 'unnati', profile_data: {} }),
      });
    } catch (e) {
      console.warn('Profile linking failed:', e);
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const client = getSupabaseClient();
    if (!client) {
      setError("Supabase not configured. Please contact support.");
      return;
    }

    setError("");
    setLoading(true);

    const { error: err, data } = await client.auth.signInWithPassword({
      email,
      password
    });

    if (err) {
      setError(err.message);
      setLoading(false);
    } else if (data?.user) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('linking') === 'true') {
        await linkProfile();
      }
      const redirect = params.get('redirect') || '/dashboard';
      window.location.href = redirect;
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const client = getSupabaseClient();
    if (!client) {
      setError("Supabase not configured.");
      return;
    }

    setError("");
    setSuccessMsg("");
    setLoading(true);

    const { error: err } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setSuccessMsg("Reset link sent! Please check your inbox.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md">
        <Link 
          href="/" 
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
            <span className="text-2xl text-display font-bold text-foreground">Unnati</span>
          </div>
          <p className="text-muted-foreground">
            {linking
              ? 'You already have an account — sign in to link it with Unnati'
              : mode === "login" ? "Sign in to your account" : "Reset your password"}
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
            <Link href="/register" className="text-accent hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}