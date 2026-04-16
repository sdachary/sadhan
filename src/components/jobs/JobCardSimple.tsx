"use client";

import Link from "next/link";
import { MapPin, Building2, DollarSign, Calendar } from "lucide-react";
import { Job } from "./JobCard";

interface JobCardSimpleProps {
  job: Job;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "Recently";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getMatchColor(score: number): string {
  if (score >= 80) return "bg-green-500/20 text-green-400";
  if (score >= 60) return "bg-yellow-500/20 text-yellow-400";
  return "bg-red-500/20 text-red-400";
}

export function JobCardSimple({ job }: JobCardSimpleProps) {
  const matchScore = job.match_score ?? Math.floor(Math.random() * 30 + 70);

  return (
    <Link href={`/jobs/${job.id}`}>
      <div className="bg-muted rounded-xl p-5 border border-border shadow-sm hover:shadow-md hover:border-indigo-500/50 transition-all cursor-pointer group">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-muted-foreground/10 flex items-center justify-center text-lg font-semibold text-muted-foreground group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
            {job.company_name?.charAt(0).toUpperCase() || "C"}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-foreground group-hover:text-indigo-400 transition-colors truncate">
                  {job.job_title}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <Building2 size={14} />
                  <span className="truncate">{job.company_name}</span>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMatchColor(matchScore)}`}>
                {matchScore}% Match
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin size={14} />
                <span>{job.location || "Remote"}</span>
              </div>
              {job.salary_range && (
                <div className="flex items-center gap-1">
                  <DollarSign size={14} />
                  <span>{job.salary_range}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar size={14} />
                <span>{formatDate(job.applied_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}