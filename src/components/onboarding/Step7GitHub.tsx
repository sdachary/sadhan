"use client";

import { useState } from "react";
import type { StepProps } from "./types";
import { GitHubEnrich } from "@/components/profile/GitHubEnrich";
import { Sparkles } from "lucide-react";

export default function Step7GitHub({ data, onUpdate, onNext, onBack }: StepProps) {
  const [imported, setImported] = useState(false);

  const handleEnriched = (skills: string[], roles: string[]) => {
    onUpdate({
      enrichedSkills: skills,
      enrichedRoles: roles,
    });
    setImported(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-1">Import from GitHub</h3>
        <p className="text-sm text-slate-500 mb-4">
          Connect your GitHub to auto-detect your skills and experience. This is optional but recommended.
        </p>
        <GitHubEnrich onEnriched={handleEnriched} />
      </div>

      {imported && (
        <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-200">
          <p className="text-sm text-indigo-700 font-medium">
            Profile imported! Your skills and experience will be used for job matching.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between pt-4">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">Back</button>
        <button
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          {imported ? 'Continue' : (
            <>
              <Sparkles className="w-4 h-4" />
              Skip & Continue
            </>
          )}
        </button>
      </div>
    </div>
  );
}
