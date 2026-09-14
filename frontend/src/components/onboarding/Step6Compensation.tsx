
import type { StepProps } from "./types";
import { DollarSign } from "lucide-react";

const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD'];
const FLEXIBILITY = ['On-site', 'Hybrid', 'Full Remote', 'Flexible'];

export default function Step6Compensation({ data, onUpdate, onNext, onBack }: StepProps) {
  const targetRange = data.targetRange || '';
  const currency = data.currency || 'USD';
  const minimum = data.minimum || '';
  const flexibility = data.flexibility || '';

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="targetRange" className="block text-sm font-medium text-slate-700 mb-2">
          Target Salary Range
        </label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="targetRange"
              type="text"
              value={targetRange}
              onChange={e => onUpdate({ targetRange: e.target.value })}
              placeholder="e.g., 120,000 - 160,000"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <select
            value={currency}
            onChange={e => onUpdate({ currency: e.target.value })}
            className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="minimum" className="block text-sm font-medium text-slate-700 mb-2">
          Minimum Acceptable
        </label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="minimum"
            type="text"
            value={minimum}
            onChange={e => onUpdate({ minimum: e.target.value })}
            placeholder="e.g., 100,000"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>
      </div>

      <div>
        <p className="block text-sm font-medium text-slate-700 mb-2">
          Location Flexibility
        </p>
        <div className="grid grid-cols-2 gap-2">
          {FLEXIBILITY.map(f => (
            <button
              key={f}
              onClick={() => onUpdate({ flexibility: f })}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                flexibility === f
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">Back</button>
        <button
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
