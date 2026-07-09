"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, BookOpen, Clock, Target, AlertTriangle,
  ExternalLink, Trash2, Loader2, Check
} from "lucide-react";
export const runtime = "edge";

interface Resource {
  title: string;
  url: string;
  platform: string;
  duration?: string;
  relevance?: number;
}

interface Gap {
  skill: string;
  importance: string;
  currentLevel: string;
  estimatedTime: string;
  realistic: boolean;
  resources: Resource[];
}

interface WeeklyWeek {
  week: number;
  focus: string;
  resources: Resource[];
  milestone: string;
}

interface LearningPlan {
  id: string;
  title: string;
  description: string | null;
  target_role: string | null;
  gaps: Gap[];
  weekly_plan: WeeklyWeek[];
  difficulty: string;
  total_duration: string;
  prerequisites: string[];
  is_archived: boolean;
  created_at: string;
}

const PLATFORM_ICONS: Record<string, string> = {
  coursera: "🎓",
  udemy: "📚",
  youtube: "▶️",
  docs: "📄",
  book: "📖",
  article: "📝",
  course: "🎯",
  tutorial: "💡",
  practice: "⚡",
};

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-amber-100 text-amber-700",
  advanced: "bg-red-100 text-red-700",
};

const IMPORTANCE_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-700",
  important: "bg-amber-100 text-amber-700",
  "nice-to-have": "bg-slate-100 text-slate-700",
};

export default function LearningPlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function fetchPlan() {
      try {
        const res = await fetch(`/api/learning-plans/${id}`);
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        setPlan(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load plan");
      } finally {
        setLoading(false);
      }
    }
    fetchPlan();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("Delete this learning plan?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/learning-plans/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      router.push("/learning-plans");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-muted w-24 rounded" />
          <div className="h-8 bg-muted w-1/2 rounded" />
          <div className="h-64 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8 text-center">
        <AlertTriangle size={32} className="text-red-400 mx-auto mb-4" />
        <p className="text-muted-foreground mb-4">{error || "Plan not found"}</p>
        <Link href="/learning-plans" className="text-accent hover:underline font-medium">
          Back to learning plans
        </Link>
      </div>
    );
  }

  const criticalGaps = plan.gaps.filter(g => g.importance === "critical").length;
  const totalWeeks = plan.weekly_plan.length;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link
        href="/learning-plans"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to learning plans
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-foreground">{plan.title}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${DIFFICULTY_COLORS[plan.difficulty]}`}>
                {plan.difficulty}
              </span>
            </div>
            {plan.description && (
              <p className="text-muted-foreground mb-3">{plan.description}</p>
            )}
            {plan.target_role && (
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Target size={14} />
                Target: <span className="font-medium text-foreground">{plan.target_role}</span>
              </p>
            )}
          </div>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-2 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
            title="Delete plan"
          >
            {deleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Skills</p>
            <p className="text-xl font-bold text-foreground">{plan.gaps.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Weeks</p>
            <p className="text-xl font-bold text-foreground">{totalWeeks}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Duration</p>
            <p className="text-xl font-bold text-foreground">{plan.total_duration}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Critical Gaps</p>
            <p className="text-xl font-bold text-red-500">{criticalGaps}</p>
          </div>
        </div>
      </div>

      {/* Prerequisites */}
      {plan.prerequisites.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
          <h2 className="font-semibold text-amber-900 flex items-center gap-2 mb-2">
            <AlertTriangle size={18} />
            Prerequisites
          </h2>
          <ul className="space-y-1">
            {plan.prerequisites.map((p, i) => (
              <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                <Check size={14} className="mt-0.5 shrink-0 text-amber-600" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Weekly Plan */}
      {plan.weekly_plan.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock size={20} className="text-accent" />
            Weekly Breakdown
          </h2>
          <div className="space-y-3">
            {plan.weekly_plan.map((week) => (
              <div key={week.week} className="bg-white rounded-xl border border-border p-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center text-sm font-bold shrink-0">
                    W{week.week}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground">{week.focus}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{week.milestone}</p>
                    {week.resources.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        {week.resources.map((r, i) => (
                          <a
                            key={i}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 transition-colors group"
                          >
                            <span>{PLATFORM_ICONS[r.platform] || "🔗"}</span>
                            <span className="flex-1 truncate">{r.title}</span>
                            {r.duration && r.duration !== "Varies" && (
                              <span className="text-xs text-muted-foreground shrink-0">{r.duration}</span>
                            )}
                            <ExternalLink size={12} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Gaps */}
      {plan.gaps.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <BookOpen size={20} className="text-accent" />
            All Skills
          </h2>
          <div className="bg-white rounded-xl border border-border divide-y divide-border">
            {plan.gaps.map((gap, i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${IMPORTANCE_COLORS[gap.importance]}`}>
                    {gap.importance}
                  </span>
                  <span className="font-medium text-foreground">{gap.skill}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>{gap.estimatedTime}</span>
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    gap.realistic ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {gap.realistic ? "achievable" : "ambitious"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
