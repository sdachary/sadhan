"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Plus, X, Briefcase, MapPin, Filter, Terminal, Activity, Target } from "lucide-react";
import { JobFilters, FilterState, JobStatus } from "@/components/jobs/JobFilters";
import { JobCard, JobCardSkeleton, Job } from "@/components/jobs/JobCard";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    status: [],
    minMatchScore: 0,
    maxMatchScore: 100,
    companyTypes: [],
    locations: [],
    skills: [],
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("limit", "100");
      const response = await fetch(`/api/applications?${params.toString()}`);
      if (!response.ok) throw new Error("Connection Failure: Failed to sync mission data.");
      const result = await response.json();
      setJobs(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operational Error: Unknown exception detected.");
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
      if (filters.status.length > 0 && !filters.status.includes(job.status as JobStatus)) return false;
      if (filters.minMatchScore > 0 && (job.match_score || 0) < filters.minMatchScore) return false;
      return true;
    });
  }, [jobs, searchQuery, filters]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Sovereign Header Section */}
      <section className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-0.5 bg-accent/10 text-accent text-[10px] font-mono border border-accent/20 uppercase tracking-widest">
                Mission Discovery Active
              </span>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                Scanning Targets...
              </span>
            </div>
            <h2 className="text-4xl text-display mb-2">Discovery Hub</h2>
            <p className="text-muted-foreground text-mono uppercase tracking-[0.2em] text-xs">
              Autonomous Threat Identification & Strategy
            </p>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-right">
                <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1">Total Signals</div>
                <div className="text-xl font-mono text-emerald-500">{jobs.length}</div>
             </div>
             <div className="w-12 h-12 border border-border flex items-center justify-center bg-muted/20">
                <Activity size={20} className="text-accent" />
             </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar: Parameter Deck */}
        <aside className="lg:col-span-4 space-y-6">
           <div className="sovereign-card p-4 bg-accent/5 border border-accent/20 mb-8">
              <div className="flex items-center gap-3">
                 <Terminal size={14} className="text-accent" />
                 <span className="text-[10px] font-mono uppercase tracking-widest text-accent">Deployment Search</span>
              </div>
              <div className="mt-4 relative">
                 <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                 <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="QUERY TARGETS..."
                    className="w-full bg-background border border-border/50 pl-12 pr-4 py-4 text-xs font-mono focus:border-accent outline-none transition-colors"
                 />
              </div>
           </div>
           
           <JobFilters onFilterChange={(f) => setFilters(f)} />
        </aside>

        {/* Main: Signal Feed */}
        <main className="lg:col-span-8">
          {loading ? (
            <div className="space-y-6">
              {[...Array(4)].map((_, i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="sovereign-card p-12 text-center border-rose-500/20 bg-rose-500/5">
              <p className="text-rose-500 font-mono text-sm mb-6">{error}</p>
              <button
                onClick={fetchJobs}
                className="px-6 py-3 bg-rose-500 text-white text-[10px] font-mono uppercase tracking-widest"
              >
                [ Re-Initialize Protocol ]
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="sovereign-card p-24 text-center">
              <div className="w-16 h-16 border border-border flex items-center justify-center mx-auto mb-8 bg-muted/20 opacity-30">
                <Target size={32} />
              </div>
              <h3 className="text-display text-xl mb-2 text-muted-foreground">Zero Signals Detected</h3>
              <p className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest">
                No targets matching current parameters found in the sector.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2 mb-2">
                <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  Displaying {filteredJobs.length} matching missions
                </div>
                <div className="flex gap-2">
                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                   <div className="w-1.5 h-1.5 bg-border rounded-full" />
                </div>
              </div>
              
              <div className="grid gap-6">
                {filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                  />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}