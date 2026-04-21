"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, Terminal, Activity, Bell, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { getAuthHeader } from "@/lib/supabase";

interface ProfileData {
  id?: string;
  name?: string;
  email?: string;
  resume_url?: string;
}

export const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const isAuthPage = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const headers = await getAuthHeader();
        const res = await fetch("/api/profile", { headers });
        const data = await res.json();
        if (data.profile?.user_id) {
          setProfile(data.profile);
        }
      } catch (err) {
        console.error("Header profile fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signOut" })
      });
      router.push("/login");
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const getInitials = () => {
    if (profile?.name) return profile.name.charAt(0).toUpperCase();
    if (profile?.email) return profile.email.charAt(0).toUpperCase();
    return "U";
  };

  if (isAuthPage) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 glass-deck">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 border border-border group-hover:border-accent flex items-center justify-center transition-colors">
              <Terminal size={20} className="text-accent" />
            </div>
            <div>
              <span className="text-xl text-display">Unnati</span>
              <div className="flex gap-1 mt-0.5">
                <div className="w-1 h-1 rounded-full bg-red-500" />
                <div className="w-1 h-1 rounded-full bg-yellow-500" />
                <div className="w-1 h-1 rounded-full bg-emerald-500" />
              </div>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/dashboard" className="px-5 py-3 min-h-[44px] text-sm text-mono uppercase tracking-widest hover:text-accent transition-colors">
              Terminal
            </Link>
            <Link href="/jobs" className="px-5 py-3 min-h-[44px] text-sm text-mono uppercase tracking-widest hover:text-accent transition-colors">
              Discovery
            </Link>
            <Link href="/cv" className="px-5 py-3 min-h-[44px] text-sm text-mono uppercase tracking-widest hover:text-accent transition-colors">
              Assets
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 border border-border bg-muted/50 rounded-none">
            <Activity size={14} className="text-accent animate-pulse" />
            <span className="text-[10px] text-mono uppercase tracking-widest text-muted-foreground">Hunt Active</span>
          </div>
          
          <button className="p-3 min-h-[44px] min-w-[44px] border border-border hover:border-accent transition-colors text-muted-foreground hover:text-accent" aria-label="Notifications">
            <Bell size={18} />
          </button>
          
          {loading ? (
            <div className="w-10 h-10 border border-border bg-accent/10 animate-pulse" />
          ) : profile ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="w-10 h-10 border border-border bg-accent/10 flex items-center justify-center text-accent font-mono text-sm hover:border-accent transition-colors"
                aria-label="Profile menu"
                aria-expanded={menuOpen}
              >
                {getInitials()}
                <ChevronDown size={10} className={`ml-1 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-border">
                    <div className="text-sm font-medium text-foreground">{profile.name || 'User'}</div>
                    <div className="text-xs text-muted-foreground truncate">{profile.email}</div>
                  </div>
                  <div className="py-1">
                    {profile?.resume_url && (
                      <Link
                        href="/onboarding"
                        className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                        onClick={() => setMenuOpen(false)}
                      >
                        <Settings size={14} />
                        Profile Settings
                      </Link>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium border border-border hover:border-accent transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};