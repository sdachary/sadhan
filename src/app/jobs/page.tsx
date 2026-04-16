"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Filter } from "lucide-react";
import { JobCardSimple } from "@/components/jobs/JobCardSimple";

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

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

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
        <h1 className="text-3xl font-bold text-foreground mb-2">Find Jobs</h1>
        <p className="text-muted-foreground">Browse and apply for open positions that match your skills.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by job title, company, or location..."
            className="w-full pl-12 pr-4 py-3 border border-border rounded-xl bg-muted focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-border rounded-xl bg-muted focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-foreground"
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
            <div key={i} className="bg-muted rounded-xl p-5 border border-border animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-muted-foreground/20 rounded-lg" />
                <div className="flex-1">
                  <div className="h-5 bg-muted-foreground/20 w-1/3 mb-3 rounded" />
                  <div className="h-4 bg-muted-foreground/10 w-1/4 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchJobs}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition-colors"
          >
            Try Again
          </button>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-muted rounded-xl p-12 text-center border border-border">
          <p className="text-foreground mb-2">No jobs found</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground mb-4">{filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""} found</p>
          {filteredJobs.map((job) => (
            <JobCardSimple key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}