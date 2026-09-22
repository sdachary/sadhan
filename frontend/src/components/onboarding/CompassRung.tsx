
import { Check, Sparkles, KeyRound, ServerCog, ChevronRight, X } from "lucide-react";

interface RungProps {
  value: string;
  onChange: (rung: string) => void;
  onSkip: () => void;
  onContinue: () => void;
}

const RUNGS = [
  {
    id: "free",
    title: "Free",
    subtitle: "Start with built-in job search & matching",
    desc: "Standard job listings, career guidance, and basic matching. No keys needed.",
    icon: <Sparkles className="w-6 h-6" />,
    features: ["Curated job board", "Career guidance", "Basic matching"],
  },
  {
    id: "byok",
    title: "Bring Your Own Key",
    subtitle: "Connect your own AI provider for advanced insights",
    desc: "Use your own API keys to unlock AI-powered evaluations, tailored resumes, and cover letters.",
    icon: <KeyRound className="w-6 h-6" />,
    features: ["AI job evaluation", "Tailored resumes", "Cover letters"],
  },
  {
    id: "byoc",
    title: "Bring Your Own Compute",
    subtitle: "Run your own engines privately",
    desc: "Plug in your own runner to power scans and reports for full control and privacy.",
    icon: <ServerCog className="w-6 h-6" />,
    features: ["Private scanning", "Self-hosted runners", "Full control"],
  },
];

export function CompassRung({ value, onChange, onSkip, onContinue }: RungProps) {
  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">How do you want to use Sadhan?</h2>
        <p className="text-slate-500">Pick an engagement level — you can change this any time in Settings.</p>
      </div>

      <div className="space-y-3">
        {RUNGS.map((r) => {
          const selected = value === r.id;
          return (
            <button
              key={r.id}
              onClick={() => onChange(r.id)}
              aria-label={`Select ${r.title}`}
              className={`w-full text-left p-5 rounded-xl border-2 transition-all ${
                selected
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-slate-200 bg-white hover:border-indigo-300"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                  selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                }`}>
                  {r.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">{r.title}</h3>
                    {selected && <Check className="w-5 h-5 text-indigo-600" />}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{r.subtitle}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {r.features.map((f) => (
                      <span key={f} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-8">
        <button
          onClick={onSkip}
          className="flex items-center gap-1 text-slate-500 hover:text-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
          Skip for now
        </button>
        <button
          onClick={onContinue}
          disabled={!value}
          className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-all disabled:opacity-50 flex-1 sm:flex-none sm:ml-4"
        >
          Continue
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
