"use client";

import { useState } from "react";
import { BookOpen, Clock, Sparkles, ChevronDown, ChevronUp, ExternalLink, AlertTriangle } from "lucide-react";
import type { LearningPlan, GapAnalysis, WeeklyPlan } from "@/lib/career-ops/learning-plan";

interface Props {
  plan: LearningPlan;
}

function GapRow({ gap }: { gap: GapAnalysis }) {
  const [expanded, setExpanded] = useState(false);

  const importanceColors: Record<string, string> = {
    critical: "bg-red-100 text-red-700 border-red-200",
    important: "bg-amber-100 text-amber-700 border-amber-200",
    "nice-to-have": "bg-slate-100 text-slate-500 border-slate-200",
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className={`px-2 py-0.5 rounded text-xs font-medium border ${importanceColors[gap.importance] || importanceColors['nice-to-have']}`}>
            {gap.importance}
          </span>
          <span className="font-medium text-slate-900">{gap.skill}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">{gap.estimatedTime}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {!gap.realistic && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 text-amber-700 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>This skill may take significant time to master. Consider focusing on adjacent skills first.</span>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Recommended Resources</p>
            {gap.resources.map((r, i) => (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-4 h-4 text-indigo-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-900 group-hover:text-indigo-600">{r.title}</p>
                    <p className="text-xs text-slate-400 capitalize">{r.platform} · {r.duration}</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WeeklyPlanView({ week }: { week: WeeklyPlan }) {
  return (
    <div className="border border-slate-200 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">
          {week.week}
        </div>
        <div>
          <p className="font-medium text-slate-900">{week.focus}</p>
          <p className="text-sm text-slate-500">{week.milestone}</p>
        </div>
      </div>
      <div className="space-y-2">
        {week.resources.slice(0, 2).map((r, i) => (
          <a
            key={i}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
          >
            <ExternalLink className="w-3 h-3" />
            {r.title}
          </a>
        ))}
      </div>
    </div>
  );
}

export function LearningPlanCard({ plan }: Props) {
  const [tab, setTab] = useState<'gaps' | 'weekly'>('gaps');

  const criticalCount = plan.gaps.filter(g => g.importance === 'critical').length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">Skill Gap Analysis</h3>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {plan.totalDuration}
            </span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
              plan.difficulty === 'beginner' ? 'bg-green-100 text-green-700 border-green-200' :
              plan.difficulty === 'intermediate' ? 'bg-amber-100 text-amber-700 border-amber-200' :
              'bg-red-100 text-red-700 border-red-200'
            }`}>
              {plan.difficulty}
            </span>
          </div>
        </div>

        {criticalCount > 0 && (
          <div className="mt-3 flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {criticalCount} critical gap{criticalCount > 1 ? 's' : ''} identified — review the learning plan below
          </div>
        )}
      </div>

      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setTab('gaps')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            tab === 'gaps'
              ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Gap Details ({plan.gaps.length})
        </button>
        <button
          onClick={() => setTab('weekly')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            tab === 'weekly'
              ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Weekly Plan ({plan.weeklyPlan.length} weeks)
        </button>
      </div>

      <div className="p-4 space-y-2">
        {tab === 'gaps' ? (
          plan.gaps.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No gaps identified. Great match!</p>
          ) : (
            plan.gaps.map((gap, i) => <GapRow key={i} gap={gap} />)
          )
        ) : (
          <div className="grid gap-3">
            {plan.weeklyPlan.map((week, i) => (
              <WeeklyPlanView key={i} week={week} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
