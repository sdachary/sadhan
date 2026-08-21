"use client";

import { useState, useEffect } from "react";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecommendedJobs } from "@/components/dashboard/RecommendedJobs";
import { PendingApprovals } from "@/components/dashboard/PendingApprovals";
import { QuickActions } from "@/components/dashboard/QuickActions";
import Link from "next/link";
import { Briefcase, ArrowRight, Search, FileText, Layers } from "lucide-react";
import { getAuthHeader } from '@/lib/db/supabase';
import { AISettingsBanner } from "@/components/settings/AISettingsBanner";

export default function Home() {
  const [isActive, setIsActive] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const initProfile = async () => {
      try {
        const headers = await getAuthHeader();
        if (!("Authorization" in headers)) return;
        const res = await fetch("/api/profile", { headers });
        const data = await res.json();
        if (data.profile && data.profile.user_id) {
          setIsActive(data.profile.is_active || false);
          setIsLoggedIn(true);
        }
      } catch (err) {
        console.error("Profile init error:", err);
      }
    };
    initProfile();
  }, []);

  if (!isLoggedIn) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20">
        <section className="mb-24">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold text-foreground mb-6 leading-tight tracking-tight">
              Your Career, <span className="text-accent">Refined.</span>
            </h1>
            <p className="text-muted-foreground text-xl leading-relaxed max-w-[65ch]">
              Sadhan is your intelligent partner in navigating the modern professional landscape.
              Accelerate your growth with AI-powered search and effortless application tracking.
            </p>
          </div>
        </section>

        <section className="mb-24">
          <div className="bg-white rounded-xl p-12 text-center border border-border">
            <h2 className="text-3xl font-bold text-foreground mb-4">Start Your Journey</h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-lg mx-auto">
              Join thousands of professionals using Sadhan to find their next big opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg font-bold hover:opacity-90 transition-all shadow-sm"
              >
                <FileText className="w-5 h-5" />
                Create Account
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-muted text-foreground rounded-lg font-bold hover:bg-border transition-all"
              >
                <Layers className="w-5 h-5" />
                Sign In
              </Link>
            </div>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-8 border border-border row-span-2">
            <div className="w-12 h-12 rounded-lg bg-accent-soft flex items-center justify-center text-accent mb-6">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">AI-Powered Search</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our algorithms scan thousands of boards to find roles that align with your profile.
            </p>
          </div>
          <div className="bg-accent rounded-xl p-8 text-accent-foreground">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-6">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Smart Applications</h3>
            <p className="text-white/80 leading-relaxed">
              Tailor your pitch. Sadhan optimizes your resume for every single application.
            </p>
          </div>
          <div className="bg-white rounded-xl p-8 border border-border">
            <div className="w-12 h-12 rounded-lg bg-accent-soft flex items-center justify-center text-accent mb-6">
              <ArrowRight className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">Seamless Workflow</h3>
            <p className="text-muted-foreground leading-relaxed">
              Review and approve AI-generated applications before they are sent to employers.
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <section className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-4 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg ${
                isActive
                  ? 'bg-success/10 text-success'
                  : 'bg-accent-soft text-accent'
              }`}>
                {isActive ? "System Active" : "Setup Required"}
              </span>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-3 tracking-tight">
              Dashboard
            </h1>
            <p className="text-muted-foreground text-lg">
              Manage your career acceleration from a single interface.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <AISettingsBanner />
      </section>

      <section className="mb-12">
        <StatsCards />
      </section>

      <section className="mb-12">
        <div className="grid lg:grid-cols-2 gap-10">
          <RecommendedJobs />
          <PendingApprovals />
        </div>
      </section>

      <section className="mb-12">
        <div className="bg-accent rounded-xl p-10 text-accent-foreground relative overflow-hidden shadow-md">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <Search className="w-6 h-6 text-white/70" />
              <h2 className="text-2xl font-bold">Find your next role</h2>
            </div>
            <p className="text-white/80 mb-8 max-w-xl text-lg leading-relaxed">
              Ready for a change? Let Sadhan discover positions that match your expertise and ambition.
            </p>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white text-accent rounded-lg font-bold hover:bg-white/90 transition-all shadow-sm"
            >
              <Briefcase className="w-5 h-5" />
              Browse Discovery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <QuickActions />
      </section>
    </div>
  );
}
