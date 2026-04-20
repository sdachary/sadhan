"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Terminal, Activity, Bell } from "lucide-react";

export const Header = () => {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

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
          
          <div className="w-10 h-10 border border-border bg-accent/10 flex items-center justify-center text-accent font-mono text-sm">
            AG
          </div>
        </div>
      </div>
    </header>
  );
};