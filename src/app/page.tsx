"use client";

import { useState, useEffect } from "react";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecommendedJobs } from "@/components/dashboard/RecommendedJobs";
import { PendingApprovals } from "@/components/dashboard/PendingApprovals";
import { QuickActions } from "@/components/dashboard/QuickActions";
import Link from "next/link";
import { Briefcase, ArrowRight, Sparkles } from "lucide-react";

export default function Home() {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const initProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data.profile) {
          setIsActive(data.profile.is_active || false);
        }
      } catch (err) {
        console.error("Profile init error:", err);
      }
    };
    initProfile();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <section className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                isActive 
                  ? 'bg-emerald-500/20 text-emerald-400' 
                  : 'bg-amber-500/20 text-amber-400'
              }`}>
                {isActive ? "Active" : "Setup needed"}
              </span>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome to Unnati
            </h1>
            <p className="text-muted-foreground text-lg">
              Your AI-powered job search assistant
            </p>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <StatsCards />
      </section>

      <section className="mb-12">
        <div className="grid lg:grid-cols-2 gap-8">
          <RecommendedJobs />
          <PendingApprovals />
        </div>
      </section>

      <section className="mb-12">
        <div className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 rounded-2xl p-8 border border-indigo-500/20">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-semibold text-foreground">
              Need to find new jobs?
            </h2>
          </div>
          <p className="text-muted-foreground mb-6 max-w-2xl">
            Let Unnati scan job boards and find positions that match your profile.
            We will recommend jobs for you to review and apply.
          </p>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-500 transition-colors"
          >
            <Briefcase className="w-5 h-5" />
            Browse Jobs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section>
        <QuickActions />
      </section>
    </div>
  );
}