"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, Terminal, Activity, Bell, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

interface ProfileData {
  id?: string;
  name?: string;
  email?: string;
  resume_url?: string;
}

export const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut: handleSignOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isAuthPage = pathname === "/login" || pathname === "/register" || pathname === "/reset-password";

  const isLoggedIn = !!user;
  const displayProfile = profile || (user ? { 
    name: user.email?.split('@')[0], 
    email: user.email 
  } : null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = () => {
    if (displayProfile?.name) return displayProfile.name.charAt(0).toUpperCase();
    if (displayProfile?.email) return displayProfile.email.charAt(0).toUpperCase();
    return "U";
  };

  if (isAuthPage) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 glass-header">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-white font-bold shadow-sm group-hover:scale-105 transition-transform">
              U
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">Sadhan</span>
          </Link>
          
          {isLoggedIn && (
            <nav className="hidden md:flex items-center gap-2">
              <Link href="/dashboard" className={`px-4 py-2 text-sm font-medium transition-colors ${pathname === '/dashboard' ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
                Dashboard
              </Link>
              <Link href="/jobs" className={`px-4 py-2 text-sm font-medium transition-colors ${pathname === '/jobs' ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
                Discovery
              </Link>
              <Link href="/cv" className={`px-4 py-2 text-sm font-medium transition-colors ${pathname === '/cv' ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
                Career Assets
              </Link>
              <Link href="/apply" className={`px-4 py-2 text-sm font-medium transition-colors ${pathname === '/apply' ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
                Apply
              </Link>
              <Link href="/learning-plans" className={`px-4 py-2 text-sm font-medium transition-colors ${pathname?.startsWith('/learning-plans') ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
                Learn
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-4">
          {isLoggedIn && (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-accent/5 text-accent rounded-full border border-accent/10">
                <Activity size={12} className="animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Hunt Active</span>
              </div>

              <button className="p-2 text-muted-foreground hover:text-foreground transition-colors" aria-label="Notifications">
                <Bell size={20} />
              </button>
            </>
          )}

          {loading ? (
            <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
          ) : isLoggedIn ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 p-1 pl-2 rounded-full border border-border hover:bg-muted/50 transition-colors"
                aria-label="Profile menu"
                aria-expanded={menuOpen}
              >
                <div className="w-7 h-7 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-xs">
                  {getInitials()}
                </div>
                <ChevronDown size={14} className={`text-muted-foreground transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-border rounded-2xl shadow-2xl overflow-hidden py-2">
                  <div className="px-4 py-3 border-b border-border mb-1">
                    <div className="text-sm font-semibold text-foreground">{displayProfile?.name || 'User'}</div>
                    <div className="text-xs text-muted-foreground truncate">{displayProfile?.email}</div>
                  </div>
                  <Link
                    href="/onboarding"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Settings size={16} />
                    Settings
                  </Link>
                  <div className="border-t border-border mt-2 pt-1">
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="px-5 py-2 text-sm font-semibold bg-accent text-white rounded-full hover:bg-accent/90 shadow-sm shadow-accent/20 transition-all active:scale-95"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );

};