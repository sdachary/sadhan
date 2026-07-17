"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Filter, Briefcase, BookmarkCheck, Loader2 } from "lucide-react";
import { JobCardSimple } from "@/components/jobs/JobCardSimple";
import { AISettingsBanner } from "@/components/settings/AISettingsBanner";

interface JobResult {
  id: string;
  source: string;
  source_id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  posted_at: string;
  salary_range?: string;
  remote?: boolean;
}

interface AppJob {
  id: string;
  job_title: string;
  company_name: string;
  job_url?: string;
  location?: string;
  salary_range?: string;
  status: string;
  applied_at?: string;
  match_score?: number;
}

type Tab = "search" | "saved";

const STATUS_LABELS: Record<string, string> = {
  FOUND: "New", APPLIED: "Applied", VIEWED: "Viewed",
  INTERVIEW: "Interview", OFFER: "Offer", REJECTED: "Rejected",
};

export default function JobsPage() {
  const [tab, setTab] = useState<Tab>("search");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [results, setResults] = useState<JobResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [apps, setApps] = useState<AppJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/applications?limit=100");
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setApps(data.data || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSaved(); }, []); // eslint-disable-line react-hooks/set-state-in-effect

  const doSearch = useCallback(async (q: string, loc: string) => {
    if (!q.trim()) return;
    setSearching(true);
    setSearched(true);
    try {
      const params = new URLSearchParams({ q, location: loc });
      const res = await fetch(`/api/jobs/search?${params}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data.data || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSearching(false);
    }
  }, []);

  const saveJob = useCallback(async (job: JobResult) => {
    setSaving(prev => new Set(prev).add(job.id));
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "default",
          company_name: job.company,
          job_title: job.title,
          job_url: job.url,
          location: job.location,
          salary_range: job.salary_range,
          source: job.source,
        }),
      });
    } catch (e) { console.error('Failed to save job application:', e); } finally {
      setSaving(prev => { const n = new Set(prev); n.delete(job.id); return n; });
      fetchSaved();
    }
  }, [fetchSaved]);

  const filteredApps = useMemo(() => {
    return apps.filter(a => filter === "all" || a.status === filter);
  }, [apps, filter]);

  const existingUrls = useMemo(() => {
    return new Set(apps.map(a => a.job_url).filter(Boolean));
  }, [apps]);

  const activeTab = (t: Tab) => tab === t
    ? 'border-accent text-accent'
    : 'border-transparent text-muted-foreground hover:text-foreground'

  const inputCls = "w-full px-4 py-3 rounded-lg bg-muted outline-none transition-all text-foreground placeholder:text-muted-foreground border-none"

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Find Jobs</h1>
        <p className="text-muted-foreground">Search and track job applications.</p>
      </div>

      <div className="mb-8">
        <AISettingsBanner />
      </div>

      <div className="flex gap-4 mb-6 border-b border-border">
        <button onClick={() => setTab("search")} className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab("search")}`}>
          <Briefcase size={16} /> Search
        </button>
        <button onClick={() => setTab("saved")} className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab("saved")}`}>
          <BookmarkCheck size={16} /> Saved ({apps.length})
        </button>
      </div>

      {tab === "search" && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex-1 relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && doSearch(query, location)} placeholder="Job title, skills, or keywords..." className={`${inputCls} pl-12`} />
            </div>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} onKeyDown={e => e.key === "Enter" && doSearch(query, location)} placeholder="Location (optional)" className={`${inputCls} w-full sm:w-48`} />
            <button onClick={() => doSearch(query, location)} disabled={searching || !query.trim()} className="px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm flex items-center gap-2 justify-center">
              {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
              Search
            </button>
          </div>

          {searching && (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm p-5 animate-pulse">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-muted rounded-lg" />
                    <div className="flex-1">
                      <div className="h-5 bg-muted w-1/3 mb-3 rounded" />
                      <div className="h-4 bg-muted/50 w-1/4 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!searching && searched && results.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-border">
              <p className="text-foreground mb-2 font-medium">No jobs found</p>
              <p className="text-sm text-muted-foreground">Try different keywords or location.</p>
            </div>
          )}

          {!searching && results.length > 0 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{results.length} job{results.length !== 1 ? "s" : ""} found</p>
              {results.map((job) => {
                const alreadySaved = existingUrls.has(job.url);
                return (
                  <div key={job.id} className="bg-white rounded-lg p-5 shadow-sm hover:shadow-md transition-all border border-border">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-lg font-semibold text-muted-foreground shrink-0">
                        {job.company?.charAt(0).toUpperCase() || "C"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold text-foreground truncate">{job.title}</h3>
                            <p className="text-sm text-muted-foreground mt-0.5">{job.company}</p>
                          </div>
                          <span className="text-xs text-muted-foreground uppercase tracking-wider whitespace-nowrap">{job.source}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{job.location || "Remote"}</span>
                          {job.salary_range && <span>{job.salary_range}</span>}
                          {job.remote && <span className="text-success">Remote</span>}
                        </div>
                        <div className="flex gap-3 mt-3">
                          <a href={job.url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline">View →</a>
                          {alreadySaved ? (
                            <span className="text-xs text-success">✓ Saved</span>
                          ) : (
                            <button onClick={() => saveJob(job)} disabled={saving.has(job.id)} className="text-xs text-muted-foreground hover:text-accent disabled:opacity-50">
                              {saving.has(job.id) ? "Saving..." : "Save"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!searching && !searched && (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-border">
              <p className="text-foreground mb-2 font-medium">Search for jobs</p>
              <p className="text-sm text-muted-foreground">Enter keywords above and hit Search to find jobs from Adzuna, Google Jobs, Remotive, and more.</p>
            </div>
          )}
        </>
      )}

      {tab === "saved" && (
        <>
          <div className="flex gap-3 mb-6">
            <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 rounded-lg bg-muted text-sm border-none outline-none text-foreground">
              <option value="all">All Status</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm p-5 animate-pulse border border-border">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-muted rounded-lg" />
                    <div className="flex-1">
                      <div className="h-5 bg-muted w-1/3 mb-3 rounded" />
                      <div className="h-4 bg-muted/50 w-1/4 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-danger/10 rounded-lg p-6 text-center border border-danger/20">
              <p className="text-danger mb-4">{error}</p>
              <button onClick={fetchSaved} className="px-4 py-2 bg-danger text-white rounded-lg hover:opacity-90 transition-opacity shadow-sm">Try Again</button>
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-border">
              <p className="text-foreground mb-2 font-medium">No saved jobs</p>
              <p className="text-sm text-muted-foreground">{filter !== "all" ? "Try a different status filter." : "Search and save jobs to track them here."}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{filteredApps.length} job{filteredApps.length !== 1 ? "s" : ""} found</p>
              {filteredApps.map(job => (
                <JobCardSimple key={job.id} job={{
                  id: job.id,
                  job_title: job.job_title,
                  company_name: job.company_name,
                  job_url: job.job_url,
                  location: job.location,
                  salary_range: job.salary_range,
                  status: job.status,
                  applied_at: job.applied_at,
                  match_score: job.match_score,
                }} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
