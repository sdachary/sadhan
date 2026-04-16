"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, MapPin, ArrowRight, Loader2, TrendingUp } from "lucide-react";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  match_score: number;
  url: string;
  posted_at: string;
}

export function RecommendedJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch("/api/jobs/listings?limit=5&sort=match_score");
        if (res.ok) {
          const data = await res.json();
          setJobs(data.data || []);
        } else {
          setJobs([]);
        }
      } catch (err) {
        setError("Failed to load jobs");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-emerald-100 text-emerald-700";
    if (score >= 60) return "bg-blue-100 text-blue-700";
    return "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <div className="bg-muted rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-6">
          <Briefcase className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Recommended Jobs
          </h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error || jobs.length === 0) {
    return (
      <div className="bg-muted rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-6">
          <Briefcase className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Recommended Jobs
          </h2>
        </div>
        <div className="text-center py-12">
          <Briefcase className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-foreground mb-2">No jobs found yet</p>
          <p className="text-sm text-muted-foreground">
            We will recommend jobs once we find matches for you
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-muted rounded-2xl p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Recommended Jobs
          </h2>
        </div>
        <Link
          href="/jobs"
          className="text-sm text-indigo-400 hover:text-indigo-300 font-medium"
        >
          View all
        </Link>
      </div>

      <div className="space-y-4">
        {jobs.map((job) => (
          <Link
            key={job.id}
            href={`/jobs/${job.id}`}
            className="block p-4 rounded-xl border border-border hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground truncate group-hover:text-indigo-400">
                  {job.title}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <span className="truncate">{job.company}</span>
                  {job.location && (
                    <>
                      <span className="opacity-50">•</span>
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3" />
                        {job.location}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {job.match_score && (
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(
                      job.match_score
                    )}`}
                  >
                    {job.match_score}%
                  </span>
                )}
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-indigo-400 transition-colors" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}