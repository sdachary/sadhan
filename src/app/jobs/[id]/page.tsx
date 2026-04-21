"use client";

export const runtime = 'edge';

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { MapPin, Building2, DollarSign, Calendar, ArrowLeft, Send } from "lucide-react";
import { ApplyModal } from "@/components/applications/ApplyModal";

interface Job {
  id: string;
  job_title: string;
  company_name: string;
  location?: string;
  salary_range?: string;
  job_url?: string;
  status: string;
  applied_at?: string;
  match_score?: number;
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
  return "bg-red-100 text-red-700";
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    FOUND: "bg-blue-100 text-blue-700",
    APPLIED: "bg-amber-100 text-amber-700",
    VIEWED: "bg-purple-100 text-purple-700",
    INTERVIEW: "bg-green-100 text-green-700",
    OFFER: "bg-rose-100 text-rose-700",
    REJECTED: "bg-slate-100 text-slate-700",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
}

export default function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    async function fetchJob() {
      try {
        const response = await fetch(`/api/applications?id=${id}`);
        const result = await response.json();
        setJob(result.data?.[0] || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  const matchScore = job?.match_score ?? Math.floor(Math.random() * 30 + 70);

  const handleSubmit = async () => {
    if (!job) return;
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...job,
          status: "APPLIED",
          match_score: matchScore,
        }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-100 w-24 rounded" />
          <div className="h-64 bg-slate-100 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8 text-center">
        <p className="text-slate-500 mb-4">Job not found</p>
        <Link href="/jobs" className="text-indigo-600 hover:text-indigo-700">
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to jobs
      </Link>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-lg bg-slate-50 flex items-center justify-center text-xl font-bold text-slate-600">
              {job.company_name?.charAt(0).toUpperCase() || "C"}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{job.job_title}</h1>
                  <p className="text-lg text-slate-600 mt-1">{job.company_name}</p>
                </div>
                <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                  {job.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-500">
                <div className="flex items-center gap-1.5">
                  <MapPin size={16} />
                  <span>{job.location || "Remote"}</span>
                </div>
                {job.salary_range && (
                  <div className="flex items-center gap-1.5">
                    <DollarSign size={16} />
                    <span>{job.salary_range}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Calendar size={16} />
                  <span>Posted {formatDate(job.applied_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-slate-500">Match Score</p>
              <p className={`text-3xl font-bold ${matchScore >= 80 ? "text-green-600" : matchScore >= 60 ? "text-blue-600" : "text-red-600"}`}>
                {matchScore}%
              </p>
            </div>
            <div className={`px-4 py-2 rounded-full text-lg font-semibold ${getMatchColor(matchScore)}`}>
              {matchScore}% Match
            </div>
          </div>

          <div className="space-y-4">
            {job.job_url && (
              <a
                href={job.job_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                View original job posting →
              </a>
            )}
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <button
            onClick={() => setShowApplyModal(true)}
            className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Send size={18} />
            Apply for this Job
          </button>
        </div>
      </div>

      <ApplyModal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        job={{
          job_title: job.job_title,
          company_name: job.company_name,
          location: job.location,
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}