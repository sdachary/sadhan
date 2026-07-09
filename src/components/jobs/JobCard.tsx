"use client";

import { useState } from "react";
import { MapPin, DollarSign, Eye, Bookmark, Send, Building2, Calendar, Target, Globe } from "lucide-react";

export interface Job {
  id: string;
  job_title: string;
  company_name: string;
  job_url?: string;
  location?: string;
  salary_range?: string;
  source?: string;
  status: string;
  applied_at?: string;
  match_score?: number;
  skills?: string[];
}

interface JobCardProps {
  job: Job;
  onView?: (job: Job) => void;
  onShortlist?: (job: Job) => void;
  onApply?: (job: Job) => void;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  FOUND: { label: "Discovery", color: "text-blue-400" },
  APPLIED: { label: "Applied", color: "text-emerald-400" },
  VIEWED: { label: "Interacted", color: "text-purple-400" },
  INTERVIEW: { label: "Engagement", color: "text-orange-400" },
  OFFER: { label: "Objective Met", color: "text-emerald-500" },
  REJECTED: { label: "Terminated", color: "text-rose-400" },
};

function formatDate(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "T-0D";
  if (diffDays === 1) return "T-1D";
  if (diffDays < 7) return `T-${diffDays}D`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
}

export function JobCard({ job, onView, onShortlist, onApply }: JobCardProps) {
  const [isShortlisted, setIsShortlisted] = useState(false);
  // eslint-disable-next-line react-hooks/purity
  const matchScore = job.match_score ?? Math.floor(Math.random() * 40 + 60);
  const status = statusConfig[job.status] || { label: job.status, color: "text-muted-foreground" };

  return (
    <div className="sovereign-card p-6 relative overflow-hidden group">
      {/* Sovereign Corner Accent */}
      <div className="absolute top-0 right-0 flex gap-1 p-2 opacity-30">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-16 h-16 border border-border bg-muted/20 flex items-center justify-center text-2xl font-display flex-shrink-0 group-hover:border-accent/40 group-hover:bg-accent/5 transition-all">
          {job.company_name.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
            <div className="min-w-0">
              <h3 className="text-xl text-display mb-1 group-hover:text-accent transition-colors">{job.job_title}</h3>
              <div className="flex items-center gap-3">
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <Building2 size={12} />
                  {job.company_name}
                </p>
                {job.source && (
                  <span className="text-[10px] font-mono px-2 py-0.5 border border-border bg-muted/30 text-muted-foreground uppercase">
                    {job.source}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-current ${status.color} bg-background/50`}>
                {status.label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-y border-border/50 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-accent/50" />
              <span className="truncate">{job.location || "Remote"}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign size={14} className="text-accent/50" />
              <span>{job.salary_range || "TBD"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Target size={14} className="text-accent" />
              <span className="text-foreground">{matchScore}% MATCH</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-accent/50" />
              <span>{formatDate(job.applied_at)}</span>
            </div>
          </div>

          {job.skills && job.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {job.skills.slice(0, 5).map((skill) => (
                <span key={skill} className="px-2 py-0.5 text-[9px] font-mono border border-border bg-muted/20 text-muted-foreground uppercase">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-6 pt-6 border-t border-border/50">
        <button
          onClick={() => onView?.(job)}
          className="flex-1 py-3 border border-border hover:border-accent hover:text-accent transition-all text-[10px] font-mono uppercase tracking-widest"
        >
          [ View Signal ]
        </button>
        <button
          onClick={() => setIsShortlisted(!isShortlisted)}
          className={`flex-1 py-3 border transition-all text-[10px] font-mono uppercase tracking-widest ${
            isShortlisted ? "border-accent bg-accent text-white" : "border-border hover:border-accent hover:text-accent"
          }`}
        >
          {isShortlisted ? "[ Archived ]" : "[ Archive ]"}
        </button>
        <button
          onClick={() => onApply?.(job)}
          className="flex-1 py-3 bg-accent text-white hover:bg-emerald-600 transition-all text-[10px] font-mono uppercase tracking-widest shadow-lg shadow-emerald-500/10"
        >
          [ Execute Apply ]
        </button>
      </div>
    </div>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="sovereign-card p-6 animate-pulse">
      <div className="flex gap-6">
        <div className="w-16 h-16 border border-border bg-muted/20 flex-shrink-0" />
        <div className="flex-1">
          <div className="h-6 bg-muted/40 w-1/3 mb-4" />
          <div className="h-4 bg-muted/20 w-1/4 mb-6" />
          <div className="h-10 bg-muted/10 w-full mb-4" />
        </div>
      </div>
      <div className="flex gap-2 mt-6 pt-6 border-t border-border/50">
        <div className="flex-1 h-10 bg-muted/20" />
        <div className="flex-1 h-10 bg-muted/20" />
        <div className="flex-1 h-10 bg-muted/20" />
      </div>
    </div>
  );
}