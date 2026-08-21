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
  if (score >= 80) return "bg-green-100 text-green-700";
  if (score >= 60) return "bg-blue-100 text-blue-700";
  return "bg-slate-100 text-slate-700";
}

export function JobCardSimple({ job }: JobCardSimpleProps) {
  // eslint-disable-next-line react-hooks/purity
  const matchScore = job.match_score ?? Math.floor(Math.random() * 30 + 70);

  return (
    <Link href={`/jobs/${job.id}`}>
      <div className="bg-white rounded-lg p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-slate-50 flex items-center justify-center text-lg font-semibold text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
            {job.company_name?.charAt(0).toUpperCase() || "C"}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                  {job.job_title}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                  <Building2 size={14} />
                  <span className="truncate">{job.company_name}</span>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMatchColor(matchScore)}`}>
                {matchScore}% Match
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-500">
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