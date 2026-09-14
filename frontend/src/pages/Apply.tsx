
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Sparkles, FileText, Check, Loader2,
  AlertTriangle, BookOpen, Target, TrendingUp, Briefcase
} from "lucide-react";

type Step = "input" | "evaluating" | "results" | "generating" | "preview" | "submitted";

interface Evaluation {
  matchScore: number;
  archetype: string;
  domain: string;
  seniority: string;
  tldr: string;
  matched: string[];
  gaps: { requirement: string; isBlocker: boolean; mitigation: string }[];
}

interface GapAnalysis {
  gaps: { skill: string; importance: string; currentLevel: string; estimatedTime: string; realistic: boolean; resources: { title: string; url: string; platform: string }[] }[];
  weeklyPlan: { week: number; focus: string; resources: { title: string; url: string; platform: string }[]; milestone: string }[];
  totalGaps: number;
}

export default function ApplyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<Step>("input");
  const [jobUrl, setJobUrl] = useState(searchParams.get("url") || "");
  const [jobTitle, setJobTitle] = useState(searchParams.get("title") || "");
  const [company, setCompany] = useState(searchParams.get("company") || "");
  const [jobDescription, setJobDescription] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysis | null>(null);
  const [documents, setDocuments] = useState<{ resume?: string; coverLetter?: string } | null>(null);
  const [error, setError] = useState("");

  const canEvaluate = jobTitle.trim() && company.trim() && jobDescription.trim();

  const handleEvaluate = async () => {
    if (!canEvaluate) return;
    setStep("evaluating");
    setError("");
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: "manual",
          jobTitle: jobTitle.trim(),
          jobCompany: company.trim(),
          jobDescription: jobDescription.trim(),
          jobUrl: jobUrl.trim(),
          confirmGenerate: false,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Evaluation failed");
        setStep("input");
        return;
      }
      setEvaluation(data.evaluation);
      setGapAnalysis(data.gapAnalysis);
      setStep("results");
    } catch {
      setError("Network error. Try again.");
      setStep("input");
    }
  };

  const handleGenerate = async () => {
    setStep("generating");
    setError("");
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: "manual",
          jobTitle: jobTitle.trim(),
          jobCompany: company.trim(),
          jobDescription: jobDescription.trim(),
          jobUrl: jobUrl.trim(),
          confirmGenerate: true,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Generation failed");
        setStep("results");
        return;
      }
      setDocuments(data.documents);
      setStep("preview");
    } catch {
      setError("Network error. Try again.");
      setStep("results");
    }
  };

  const handleSavePlan = async () => {
    try {
      await fetch("/api/learning-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Skills for ${jobTitle} at ${company}`,
          description: `Auto-generated learning plan from applying to ${jobTitle} at ${company}`,
          targetRole: jobTitle,
          gapRequirements: gapAnalysis?.gaps.map(g => g.skill) || [],
        }),
      });
    } catch (e) { console.error('Failed to save learning plan:', e); }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-600";
    if (score >= 50) return "text-amber-600";
    return "text-red-600";
  };

  const getBadgeColor = (imp: string) => {
    if (imp === "critical") return "bg-red-100 text-red-700";
    if (imp === "important") return "bg-amber-100 text-amber-700";
    return "bg-slate-100 text-slate-700";
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link
         to="/jobs"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to jobs
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Apply for a Job</h1>
        <p className="text-muted-foreground mt-1">
          Evaluate fit, analyze skill gaps, and generate tailored documents.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-6">
          <AlertTriangle size={16} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8 text-sm">
        {["input", "results", "preview"].map((s, i) => {
          const idx = ["input", "results", "preview"].indexOf(step === "evaluating" || step === "generating" ? s : step);
          const active = ["input", "results", "preview"][i] === step || (step === "evaluating" && s === "input") || (step === "generating" && (s === "input" || s === "results")) || (s === "preview" && (step === "preview" || step === "submitted"));
          const done = i < idx;
          return (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                done ? "bg-green-500 text-white" : active ? "bg-accent text-white" : "bg-muted text-muted-foreground"
              }`}>
                {done ? <Check size={14} /> : i + 1}
              </div>
              <span className={active ? "text-foreground font-medium" : "text-muted-foreground"}>
                {s === "input" ? "Job Details" : s === "results" ? "Analysis" : "Documents"}
              </span>
              {i < 2 && <div className="w-8 h-px bg-border mx-1" />}
            </div>
          );
        })}
      </div>

      {/* Step 1: Input */}
      {step === "input" && (
        <div className="bg-white rounded-xl border border-border p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="applyJobTitle" className="block text-sm font-medium text-foreground mb-1.5">Job Title *</label>
              <input
                id="applyJobTitle"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Software Engineer"
                className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none"
              />
            </div>
            <div>
              <label htmlFor="applyCompany" className="block text-sm font-medium text-foreground mb-1.5">Company *</label>
              <input
                id="applyCompany"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="applyJobUrl" className="block text-sm font-medium text-foreground mb-1.5">
              Job URL <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              id="applyJobUrl"
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="https://example.com/jobs/..."
              className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none"
            />
          </div>

          <div>
            <label htmlFor="applyJobDescription" className="block text-sm font-medium text-foreground mb-1.5">Job Description *</label>
            <textarea
              id="applyJobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={10}
              className="w-full px-4 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:ring-2 focus:ring-accent/20 outline-none resize-y font-mono text-sm"
            />
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3">
            <Sparkles size={20} className="text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-indigo-900">AI-Powered Analysis</p>
              <p className="text-sm text-indigo-700 mt-0.5">
                We&apos;ll analyze your fit, identify skill gaps with a learning plan, and generate a tailored resume + cover letter.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 rounded-lg bg-muted text-muted-foreground font-medium hover:bg-muted/80 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleEvaluate}
              disabled={!canEvaluate}
              className="flex-1 px-6 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              <Target size={18} />
              Analyze Fit
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Evaluating */}
      {(step === "evaluating" || step === "generating") && (
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <Loader2 size={48} className="animate-spin text-accent mx-auto mb-4" />
          <p className="text-lg font-medium text-foreground">
            {step === "evaluating" ? "Analyzing job fit..." : "Generating tailored documents..."}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {step === "evaluating" ? "Comparing with your profile and identifying skill gaps" : "Crafting resume and cover letter"}
          </p>
        </div>
      )}

      {/* Step 3: Results */}
      {step === "results" && evaluation && (
        <div className="space-y-6">
          {/* Match Score */}
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Target size={20} className="text-accent" />
                Job Fit Score
              </h2>
              <span className={`text-3xl font-bold ${getScoreColor(evaluation.matchScore)}`}>
                {evaluation.matchScore}%
              </span>
            </div>
            <p className="text-muted-foreground">{evaluation.tldr}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              <span className="px-3 py-1 rounded-full bg-accent/10 text-accent font-medium">{evaluation.archetype}</span>
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 font-medium">{evaluation.domain}</span>
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">{evaluation.seniority}</span>
            </div>
          </div>

          {/* Matched & Gaps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {evaluation.matched?.length > 0 && (
              <div className="bg-white rounded-xl border border-border p-5">
                <h3 className="font-medium text-foreground flex items-center gap-2 mb-3">
                  <TrendingUp size={16} className="text-green-500" />
                  Matched Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.matched.map((s: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {evaluation.gaps?.length > 0 && (
              <div className="bg-white rounded-xl border border-border p-5">
                <h3 className="font-medium text-foreground flex items-center gap-2 mb-3">
                  <AlertTriangle size={16} className="text-amber-500" />
                  Skill Gaps
                </h3>
                <div className="space-y-2">
                  {evaluation.gaps.map((g: any, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${g.isBlocker ? "bg-red-500" : "bg-amber-400"}`} />
                      <div>
                        <span className="text-foreground font-medium">{g.requirement}</span>
                        {g.mitigation && <p className="text-muted-foreground text-xs mt-0.5">{g.mitigation}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Gap Analysis + Learning Plan */}
          {gapAnalysis && gapAnalysis.gaps.length > 0 && (
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <BookOpen size={20} className="text-accent" />
                  Learning Plan
                </h2>
                <span className="text-sm text-muted-foreground">{gapAnalysis.gaps.length} gaps identified</span>
              </div>

              <div className="space-y-3 mb-6">
                {gapAnalysis.gaps.map((g, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getBadgeColor(g.importance)}`}>
                        {g.importance}
                      </span>
                      <span className="text-sm font-medium text-foreground">{g.skill}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{g.estimatedTime}</span>
                      <span className={`px-1.5 py-0.5 rounded ${g.realistic ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {g.realistic ? "achievable" : "ambitious"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Weekly Plan Preview */}
              {gapAnalysis.weeklyPlan.length > 0 && (
                <div>
                  <h3 className="font-medium text-foreground mb-3">Weekly Breakdown</h3>
                  <div className="space-y-2">
                    {gapAnalysis.weeklyPlan.slice(0, 4).map((w) => (
                      <div key={w.week} className="flex items-start gap-3 p-3 rounded-lg border border-border">
                        <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold shrink-0">
                          W{w.week}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{w.focus}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{w.milestone}</p>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {w.resources.slice(0, 2).map((r, ri) => (
                              <a
                                key={ri}
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-accent hover:underline"
                              >
                                {r.platform}
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                    {gapAnalysis.weeklyPlan.length > 4 && (
                      <p className="text-xs text-muted-foreground text-center pt-1">
                        +{gapAnalysis.weeklyPlan.length - 4} more weeks
                      </p>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={handleSavePlan}
                className="mt-4 text-sm text-accent hover:text-accent/80 font-medium flex items-center gap-1.5"
              >
                <BookOpen size={14} />
                Save as Learning Plan
              </button>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep("input")}
              className="px-6 py-2.5 rounded-lg bg-muted text-muted-foreground font-medium hover:bg-muted/80 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleGenerate}
              className="flex-1 px-6 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <FileText size={18} />
              Generate Documents &amp; Apply
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Preview */}
      {step === "preview" && documents && (
        <div className="space-y-6">
          {documents.resume && (
            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2 mb-4">
                <FileText size={20} className="text-accent" />
                Tailored Resume
              </h2>
              <div className="bg-muted border border-border rounded-lg p-4 text-sm text-foreground max-h-80 overflow-y-auto whitespace-pre-wrap font-mono">
                {documents.resume}
              </div>
            </div>
          )}

          {documents.coverLetter && (
            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2 mb-4">
                <FileText size={20} className="text-accent" />
                Cover Letter
              </h2>
              <div className="bg-muted border border-border rounded-lg p-4 text-sm text-foreground max-h-80 overflow-y-auto whitespace-pre-wrap font-mono">
                {documents.coverLetter}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleGenerate}
              className="px-6 py-2.5 rounded-lg bg-muted text-muted-foreground font-medium hover:bg-muted/80 transition-colors"
            >
              Regenerate
            </button>
            <button
              onClick={() => setStep("submitted")}
              className="flex-1 px-6 py-2.5 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <Check size={18} />
              Approve &amp; Submit
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Submitted */}
      {step === "submitted" && (
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <Check size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Application Submitted!</h2>
          <p className="text-muted-foreground mb-6">
            Your application for <span className="font-semibold text-foreground">{jobTitle}</span> at{" "}
            <span className="font-semibold text-foreground">{company}</span> has been recorded.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
               to="/applications"
              className="px-6 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors shadow-sm"
            >
              <Briefcase size={18} className="inline mr-2" />
              View Applications
            </Link>
            <Link
               to="/jobs"
              className="px-6 py-2.5 bg-muted text-muted-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors"
            >
              Browse More Jobs
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
