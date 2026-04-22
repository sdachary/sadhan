"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Terminal, ArrowLeft } from "lucide-react";

let supabase: SupabaseClient | null = null;

function getSupabaseClient() {
  if (supabase) return supabase;
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }
  
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { flowType: "pkce" }
  });
  
  return supabase;
}

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [configError, setConfigError] = useState("");
  const [clientReady, setClientReady] = useState(false);
  const checkedSession = useRef(false);

  useEffect(() => {
    const checkSession = async () => {
      const client = getSupabaseClient();
      if (!client) {
        setConfigError("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
        return;
      }
      setClientReady(true);
      // Check if already logged in
      const { data } = await client.auth.getSession();
      if (data.session && !checkedSession.current) {
        checkedSession.current = true;
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get('redirect') || '/dashboard';
        router.push(redirect);
      }
    };
    checkSession();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const client = getSupabaseClient();
    if (!client) {
      setError("Supabase not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      return;
    }

    setError("");
    setLoading(true);

    const { error: err } = await client.auth.signInWithPassword({
      email,
      password
    });

    if (err) {
      setError(err.message);
      setLoading(false);
    } else {
      // Set session cookie for middleware
      const { data: { session } } = await client.auth.getSession();
      if (session) {
        document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;
      }
      
      const params = new URLSearchParams(window.location.search);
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

  if (configError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-6 rounded-xl max-w-md">
          <h2 className="font-bold mb-2">Configuration Error</h2>
          <p className="text-sm">{configError}</p>
        </div>
      </div>
    );
  }

  if (!clientReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-foreground">Loading...</div>
      </div>
    );
  }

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
            <Terminal size={24} className="text-accent" />
            <span className="text-2xl text-display font-bold text-foreground">Unnati</span>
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
                aria-describedby="email-hint"
              />
              <span id="email-hint" className="sr-only">Enter your email address</span>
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
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-foreground placeholder:text-muted-foreground"
                  placeholder="••••••••"
                  required
                  aria-describedby="password-hint"
                />
                <span id="password-hint" className="sr-only">Enter your password</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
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