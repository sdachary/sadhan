
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen, Plus, Loader2, Trash2, Clock, Target,
  AlertTriangle, Sparkles, X, ChevronRight
} from "lucide-react";

interface LearningPlan {
  id: string;
  title: string;
  description: string | null;
  target_role: string | null;
  gaps: any[];
  weekly_plan: any[];
  difficulty: string;
  total_duration: string;
  prerequisites: string[];
  is_archived: boolean;
  created_at: string;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-amber-100 text-amber-700",
  advanced: "bg-red-100 text-red-700",
};

export default function LearningPlansPage() {
  const [plans, setPlans] = useState<LearningPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newTargetRole, setNewTargetRole] = useState("");
  const [newSkills, setNewSkills] = useState("");

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/learning-plans");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setPlans(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load plans");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  const handleCreate = async () => {
    if (!newTitle.trim() || !newSkills.trim()) return;
    setCreating(true);
    try {
      const skills = newSkills.split(",").map(s => s.trim()).filter(Boolean);
      const res = await fetch("/api/learning-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          targetRole: newTargetRole.trim() || null,
          gapRequirements: skills,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setShowCreate(false);
      setNewTitle("");
      setNewTargetRole("");
      setNewSkills("");
      await fetchPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create plan");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this learning plan?")) return;
    try {
      const res = await fetch(`/api/learning-plans/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setPlans(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete plan");
    }
  };

  const getDifficultyColor = (diff: string) => DIFFICULTY_COLORS[diff] || "bg-slate-100 text-slate-700";

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Learning Plans</h1>
          <p className="text-muted-foreground mt-1">
            Skill gap analysis and weekly learning roadmaps.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={18} />
          New Plan
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-6">
          <AlertTriangle size={16} className="shrink-0" />
          {error}
          <button onClick={() => setError(null)} className="ml-auto">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Create form */}
      {showCreate && (
        <div className="bg-white rounded-xl border border-border p-6 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Sparkles size={20} className="text-accent" />
              Create Learning Plan
            </h2>
            <button onClick={() => setShowCreate(false)} className="p-1 rounded-lg hover:bg-muted transition-colors">
              <X size={20} className="text-muted-foreground" />
            </button>
          </div>

          <div>
            <label htmlFor="planTitle" className="block text-sm font-medium text-foreground mb-1">Plan Title *</label>
            <input
              id="planTitle"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Full Stack Engineer Skills"
              className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none"
            />
          </div>

          <div>
            <label htmlFor="planTargetRole" className="block text-sm font-medium text-foreground mb-1">
              Target Role <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              id="planTargetRole"
              type="text"
              value={newTargetRole}
              onChange={(e) => setNewTargetRole(e.target.value)}
              placeholder="e.g. Senior Software Engineer"
              className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none"
            />
          </div>

          <div>
            <label htmlFor="planSkills" className="block text-sm font-medium text-foreground mb-1">
              Skills to Learn * <span className="text-muted-foreground font-normal">(comma-separated)</span>
            </label>
            <textarea
              id="planSkills"
              value={newSkills}
              onChange={(e) => setNewSkills(e.target.value)}
              placeholder="e.g. React, TypeScript, Docker, Kubernetes, AWS"
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowCreate(false)}
              className="px-6 py-2.5 rounded-lg bg-muted text-muted-foreground font-medium hover:bg-muted/80 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={creating || !newTitle.trim() || !newSkills.trim()}
              className="flex-1 px-6 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              {creating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {creating ? "Generating..." : "Generate Plan"}
            </button>
          </div>
        </div>
      )}

      {/* Plans list */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-border p-6 animate-pulse">
              <div className="h-5 bg-muted w-1/3 mb-3 rounded" />
              <div className="h-4 bg-muted w-1/2 rounded" />
            </div>
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <BookOpen size={48} className="text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No learning plans yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">
            Create a plan from a job&apos;s skill gaps or add skills you want to learn.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors inline-flex items-center gap-2 shadow-sm"
          >
            <Plus size={18} />
            Create Your First Plan
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => (
            <Link
              key={plan.id}
               to={`/learning-plans/${plan.id}`}
              className="block bg-white rounded-xl border border-border p-5 hover:border-accent/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <h3 className="text-lg font-semibold text-foreground truncate">{plan.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(plan.difficulty)}`}>
                      {plan.difficulty}
                    </span>
                  </div>
                  {plan.description && (
                    <p className="text-sm text-muted-foreground line-clamp-1">{plan.description}</p>
                  )}
                  {plan.target_role && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                      <Target size={14} />
                      {plan.target_role}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BookOpen size={14} />
                      {plan.gaps?.length || 0} skills
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {plan.total_duration || plan.weekly_plan?.length + " weeks" || "—"}
                    </span>
                    <span>
                      {new Date(plan.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleDelete(plan.id);
                    }}
                    className="p-2 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
                    title="Delete plan"
                  >
                    <Trash2 size={16} />
                  </button>
                  <ChevronRight size={20} className="text-muted-foreground" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
