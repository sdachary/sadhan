"use client";

import { useState, useMemo } from "react";
import { X, SlidersHorizontal, Target, CheckCircle, Search, Filter } from "lucide-react";

export type JobStatus = "FOUND" | "APPLIED" | "VIEWED" | "INTERVIEW" | "OFFER" | "REJECTED";

export interface JobFiltersProps {
  onFilterChange?: (filters: FilterState) => void;
}

export interface FilterState {
  status: JobStatus[];
  minMatchScore: number;
  maxMatchScore: number;
  companyTypes: string[];
  locations: string[];
  skills: string[];
}

const STATUS_OPTIONS: { value: JobStatus; label: string }[] = [
  { value: "FOUND", label: "Discovery" },
  { value: "APPLIED", label: "Applied" },
  { value: "VIEWED", label: "Interacted" },
  { value: "INTERVIEW", label: "Engagement" },
  { value: "OFFER", label: "Objective Met" },
  { value: "REJECTED", label: "Terminated" },
];

const COMPANY_TYPES = ["Startup", "Big Tech", "Enterprise", "Consulting", "Fintech", "Healthcare"];
const LOCATIONS = ["Remote", "London", "New York", "San Francisco", "Austin", "Seattle"];
const SKILLS = ["React", "TypeScript", "Node.js", "Python", "Go", "AWS", "Machine Learning"];

export function JobFilters({ onFilterChange }: JobFiltersProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    status: [],
    minMatchScore: 0,
    maxMatchScore: 100,
    companyTypes: [],
    locations: [],
    skills: [],
  });

  const handleToggle = (key: keyof FilterState, value: any) => {
    const current = filters[key] as any[];
    const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    const newFilters = { ...filters, [key]: next };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const activeCount = useMemo(() => {
    let count = 0;
    if (filters.status.length) count++;
    if (filters.minMatchScore > 0 || filters.maxMatchScore < 100) count++;
    if (filters.companyTypes.length) count++;
    if (filters.locations.length) count++;
    if (filters.skills.length) count++;
    return count;
  }, [filters]);

  return (
    <div className="sovereign-card overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
        <div className="flex items-center gap-3">
          <SlidersHorizontal size={18} className="text-accent" />
          <h3 className="text-xs font-mono uppercase tracking-[0.2em]">Parameter Deck</h3>
        </div>
        {activeCount > 0 && (
          <div className="px-2 py-0.5 bg-accent text-white text-[10px] font-mono">
            {activeCount} ACTIVE
          </div>
        )}
      </div>

      <div className="p-6 space-y-8">
        {/* Status */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Vector Status</label>
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleToggle("status", opt.value)}
                className={`px-3 py-1.5 text-[10px] font-mono border uppercase tracking-widest transition-all ${
                  filters.status.includes(opt.value)
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border hover:border-accent/40 text-muted-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Match Score */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Relevance Threshold</label>
            <span className="text-[10px] font-mono text-accent">{filters.minMatchScore}%+</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={filters.minMatchScore}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setFilters({ ...filters, minMatchScore: val });
              onFilterChange?.({ ...filters, minMatchScore: val });
            }}
            className="w-full h-1 bg-border rounded-none appearance-none cursor-pointer accent-accent"
          />
        </div>

        {/* Categories */}
        {[
          { label: "Entity Type", key: "companyTypes" as const, options: COMPANY_TYPES },
          { label: "Geographic Constraint", key: "locations" as const, options: LOCATIONS },
          { label: "Technical Assets", key: "skills" as const, options: SKILLS },
        ].map((section) => (
          <div key={section.key} className="space-y-4">
            <label className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{section.label}</label>
            <div className="flex flex-wrap gap-2">
              {section.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleToggle(section.key, opt)}
                  className={`px-3 py-1.5 text-[10px] font-mono border uppercase tracking-widest transition-all ${
                    (filters[section.key] as string[]).includes(opt)
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border hover:border-accent/40 text-muted-foreground"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={() => {
            const cleared = {
              status: [],
              minMatchScore: 0,
              maxMatchScore: 100,
              companyTypes: [],
              locations: [],
              skills: [],
            };
            setFilters(cleared);
            onFilterChange?.(cleared);
          }}
          className="w-full py-3 border border-border text-muted-foreground hover:text-rose-400 hover:border-rose-400/40 transition-all text-[10px] font-mono uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <X size={14} /> [ Global Reset ]
        </button>
      </div>
    </div>
  );
}