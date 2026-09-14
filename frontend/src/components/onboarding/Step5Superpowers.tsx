
import { useState } from "react";
import type { StepProps } from "./types";
import { Sparkles, Plus, X, Zap } from "lucide-react";

const ARCHETYPES = [
  'AI/ML Engineer', 'Full Stack Engineer', 'Backend Engineer', 'Frontend Engineer',
  'DevOps Engineer', 'Data Engineer', 'Mobile Engineer', 'Security Engineer',
  'Platform Engineer', 'MLOps Engineer', 'Data Scientist', 'Product Engineer',
];

const SUGGESTED_SUPERPOWERS = [
  'System Design', 'API Architecture', 'Performance Optimization', 'Team Leadership',
  'Rapid Prototyping', 'Code Review', 'Technical Writing', 'Cross-team Collaboration',
  'Database Design', 'Cloud Architecture', 'CI/CD Automation', 'Testing Strategy',
];

export default function Step5Superpowers({ data, onUpdate, onNext, onBack }: StepProps) {
  const [newSuperpower, setNewSuperpower] = useState('');

  const superpowers: string[] = data.superpowers || [];
  const archetype: string = data.archetype || '';
  const headline: string = data.headline || '';

  const addSuperpower = (skill: string) => {
    if (!superpowers.includes(skill)) {
      onUpdate({ superpowers: [...superpowers, skill] });
    }
  };

  const removeSuperpower = (skill: string) => {
    onUpdate({ superpowers: superpowers.filter((s: string) => s !== skill) });
  };

  const handleCustomAdd = () => {
    if (newSuperpower.trim() && !superpowers.includes(newSuperpower.trim())) {
      addSuperpower(newSuperpower.trim());
      setNewSuperpower('');
    }
  };

  const canProceed = archetype && superpowers.length >= 2;

  return (
    <div className="space-y-6">
      <div>
        <p className="block text-sm font-medium text-slate-700 mb-2">
          Primary Archetype <span className="text-red-500">*</span>
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ARCHETYPES.map(a => (
            <button
              key={a}
              onClick={() => onUpdate({ archetype: a })}
              className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                archetype === a
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="headline" className="block text-sm font-medium text-slate-700 mb-2">
          Professional Headline
        </label>
        <input
          id="headline"
          type="text"
          value={headline}
          onChange={e => onUpdate({ headline: e.target.value })}
          placeholder="e.g., AI Engineer building scalable ML systems"
          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      <div>
        <p className="block text-sm font-medium text-slate-700 mb-2">
          Superpowers <span className="text-red-500">*</span>
          <span className="text-xs text-slate-400 font-normal ml-2">(at least 2)</span>
        </p>

        <div className="flex flex-wrap gap-2 mb-3">
          {superpowers.map((s: string) => (
            <span key={s} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium">
              <Zap className="w-3 h-3" />
              {s}
              <button onClick={() => removeSuperpower(s)} className="hover:text-red-500">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTED_SUPERPOWERS.filter(s => !superpowers.includes(s)).slice(0, 6).map(s => (
            <button
              key={s}
              onClick={() => addSuperpower(s)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 text-sm hover:bg-slate-200 transition-colors"
            >
              <Plus className="w-3 h-3" />
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newSuperpower}
            onChange={e => setNewSuperpower(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCustomAdd()}
            placeholder="Add custom superpower..."
            className="flex-1 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
          <button
            onClick={handleCustomAdd}
            disabled={!newSuperpower.trim()}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">Back</button>
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Continue
        </button>
      </div>
    </div>
  );
}
