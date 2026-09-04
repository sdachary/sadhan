'use client';

import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from "react";
import { Search, Plus, X, Briefcase, MapPin, Filter, Eye, CheckCircle, XCircle, Clock, Columns3, List } from "lucide-react";
import Link from "next/link";
import { JobFilters, FilterState, JobStatus } from "@/components/jobs/JobFilters";
import { JobCard, JobCardSkeleton, Job } from "@/components/jobs/JobCard";

const KanbanBoard = lazy(() => import("@/components/applications/KanbanBoard"));

const STATUS_COLORS: Record<string, string> = {
  FOUND: "bg-amber-500/20 text-amber-400",
  APPLIED: "bg-blue-500/20 text-blue-400",
  VIEWED: "bg-yellow-500/20 text-yellow-400",
  INTERVIEW: "bg-purple-500/20 text-purple-400",
  OFFER: "bg-green-500/20 text-green-400",
  REJECTED: "bg-red-500/20 text-red-400",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  FOUND: <Eye className="w-4 h-4" />,
  APPLIED: <Clock className="w-4 h-4" />,
  VIEWED: <Eye className="w-4 h-4" />,
  INTERVIEW: <Briefcase className="w-4 h-4" />,
  OFFER: <CheckCircle className="w-4 h-4" />,
  REJECTED: <XCircle className="w-4 h-4" />,
};

interface Application {
  id: string;
  company_name: string;
  job_title: string;
  job_url: string | null;
  status: string;
  applied_at: string;
  location: string | null;
  match_score: number | null;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "board">("list");

  const handleStatusChange = async (id: string, newStatus: string) => {
    const prevApp = applications.find(a => a.id === id);
    const prevStatus = prevApp?.status;
    setApplications(apps => apps.map(a => a.id === id ? { ...a, status: newStatus } : a));
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to update status");
      const result = await res.json();
      setApplications(apps => apps.map(a => a.id === id ? { ...a, ...result.data } : a));
    } catch {
      if (prevStatus) setApplications(apps => apps.map(a => a.id === id ? { ...a, status: prevStatus } : a));
    }
  };

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/applications?limit=100");
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to fetch applications");
      }
      const result = await response.json();
      setApplications(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchApplications(); }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          app.job_title?.toLowerCase().includes(query) ||
          app.company_name?.toLowerCase().includes(query) ||
          app.location?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [applications, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: applications.length,
      found: applications.filter(a => a.status === "FOUND").length,
      applied: applications.filter(a => a.status === "APPLIED").length,
      interview: applications.filter(a => a.status === "INTERVIEW").length,
      offer: applications.filter(a => a.status === "OFFER").length,
      rejected: applications.filter(a => a.status === "REJECTED").length,
    };
  }, [applications]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Applications</h1>
          <p className="text-muted-foreground mt-1">Track your job applications and their status</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          <div className="bg-muted rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </div>
          <div className="bg-muted rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-amber-400">{stats.found}</div>
            <div className="text-sm text-muted-foreground">Found</div>
          </div>
          <div className="bg-muted rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-blue-400">{stats.applied}</div>
            <div className="text-sm text-muted-foreground">Applied</div>
          </div>
          <div className="bg-muted rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-purple-400">{stats.interview}</div>
            <div className="text-sm text-muted-foreground">Interview</div>
          </div>
          <div className="bg-muted rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-green-400">{stats.offer}</div>
            <div className="text-sm text-muted-foreground">Offer</div>
          </div>
          <div className="bg-muted rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-red-400">{stats.rejected}</div>
            <div className="text-sm text-muted-foreground">Rejected</div>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search applications by title, company, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 text-foreground bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-transparent placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex bg-muted border border-border rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === "list" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === "board" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Columns3 className="w-4 h-4" />
              Board
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg border border-border p-6 animate-pulse">
                <div className="h-4 bg-muted-foreground/20 rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-muted-foreground/10 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={fetchApplications}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg"
            >
              Retry
            </button>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="bg-muted border border-border rounded-xl p-12 text-center">
            <Briefcase className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No applications yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6">
              Start by adding your first job application from the Jobs page!
            </p>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Browse Jobs
            </Link>
          </div>
        ) : viewMode === "board" ? (
          <Suspense fallback={
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <KanbanBoard applications={filteredApplications} onStatusChange={handleStatusChange} />
          </Suspense>
        ) : (
          <div className="space-y-3">
            {filteredApplications.map((app) => (
              <div
                key={app.id}
                className="bg-muted rounded-lg border border-border p-4 hover:border-indigo-500/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-foreground truncate">
                        {app.job_title}
                      </h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[app.status] || STATUS_COLORS.FOUND}`}>
                        {STATUS_ICONS[app.status] || STATUS_ICONS.FOUND}
                        {app.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{app.company_name}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      {app.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {app.location}
                        </span>
                      )}
                      <span>
                        Applied: {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'N/A'}
                      </span>
                      {app.match_score !== null && (
                        <span className="text-indigo-400 font-medium">
                          {app.match_score}% match
                        </span>
                      )}
                    </div>
                  </div>
                  {app.job_url && (
                    <a
                      href={app.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 text-sm font-medium"
                    >
                      View Job →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}