"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Plus, X, Briefcase, MapPin, Filter } from "lucide-react";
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
      if (filters.status.length === 1) {
        params.set("status", filters.status[0]);
      }
      params.set("limit", "20");
      params.set("offset", "0");

      const response = await fetch(`/api/applications?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch jobs");
      
      const result = await response.json();
      setJobs(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [filters.status]);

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

      if (filters.locations.length > 0 && job.location) {
        const matchesLocation = filters.locations.some(
          (loc) => job.location?.toLowerCase().includes(loc.toLowerCase())
        );
        if (!matchesLocation) return false;
      }

      return true;
    });
  }, [jobs, searchQuery, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status.length > 0) count++;
    if (filters.minMatchScore > 0 || filters.maxMatchScore < 100) count++;
    if (filters.companyTypes.length > 0) count++;
    if (filters.locations.length > 0) count++;
    if (filters.skills.length > 0) count++;
    return count;
  }, [filters]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const handleView = (job: Job) => {
    if (job.job_url) {
      window.open(job.job_url, "_blank");
    }
  };

  const handleApply = (job: Job) => {
    console.log("Applying to job:", job);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-gray-600 mt-1">Find and apply to your dream job</p>
        </div>

        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search jobs by title, company, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 text-gray-900 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-gray-400"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-colors ${
                showFilters || activeFilterCount > 0
                  ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Filter className="w-5 h-5" />
              <span className="font-medium">Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-indigo-600 rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className={showFilters ? "block" : "hidden lg:block"}>
            <div className="sticky top-24">
              <JobFilters onFilterChange={handleFilterChange} />
            </div>
          </div>

          <div className="lg:col-span-3">
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <JobCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <p className="text-red-600">{error}</p>
                <button
                  onClick={fetchJobs}
                  className="mt-4 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg"
                >
                  Retry
                </button>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
                <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-600 max-w-sm mx-auto">
                  {jobs.length === 0
                    ? "You haven't added any jobs yet. Start by adding your first job application!"
                    : "No jobs match your current filters. Try adjusting your search criteria."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <p className="text-sm text-gray-500">
                    Showing {filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""}
                  </p>
                </div>
                {filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onView={handleView}
                    onApply={handleApply}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}