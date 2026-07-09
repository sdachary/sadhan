"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Filter } from "lucide-react";
import { JobCardSimple } from "@/components/jobs/JobCardSimple";
import { AISettingsBanner } from "@/components/settings/AISettingsBanner";

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("limit", "100");
      const response = await fetch(`/api/applications?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to load jobs");
      const result = await response.json();
      setJobs(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchJobs(); }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          job.job_title?.toLowerCase().includes(query) ||
          job.company_name?.toLowerCase().includes(query) ||
          job.location?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }
      if (statusFilter !== "all" && job.status !== statusFilter) return false;
      return true;
    });
  }, [jobs, searchQuery, statusFilter]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Find Jobs</h1>
        <p className="text-slate-500">Browse and apply for open positions that match your skills.</p>
      </div>

      <div className="mb-8">
        <AISettingsBanner />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by job title, company, or location..."
            className="w-full pl-12 pr-4 py-3 rounded-lg bg-slate-50 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-slate-900 placeholder:text-slate-400 border-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-lg bg-slate-50 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-slate-900 border-none"
        >
          <option value="all">All Status</option>
          <option value="FOUND">New</option>
          <option value="APPLIED">Applied</option>
          <option value="VIEWED">Viewed</option>
          <option value="INTERVIEW">Interview</option>
          <option value="OFFER">Offer</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-5 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-lg" />
                <div className="flex-1">
                  <div className="h-5 bg-slate-100 w-1/3 mb-3 rounded" />
                  <div className="h-4 bg-slate-50 w-1/4 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-lg p-6 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchJobs}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm"
          >
            Try Again
          </button>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <p className="text-slate-900 mb-2 font-medium">No jobs found</p>
          <p className="text-sm text-slate-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-500 mb-4">{filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""} found</p>
          {filteredJobs.map((job) => (
            <JobCardSimple key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}