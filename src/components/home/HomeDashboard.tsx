"use client";

import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecommendedJobs } from "@/components/dashboard/RecommendedJobs";
import { PendingApprovals } from "@/components/dashboard/PendingApprovals";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { AISettingsBanner } from "@/components/settings/AISettingsBanner";
import { useAuth } from '@/components/providers/AuthProvider';
import Link from "next/link";
import { Briefcase, ArrowRight, Search } from "lucide-react";

export function HomeDashboard() {
  const { user, profile, loading } = useAuth();
  if (!user) return null;
  const isActive = profile?.is_active ?? false;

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
