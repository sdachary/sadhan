"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, X } from "lucide-react";

export function AISettingsBanner() {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkSettings = async () => {
      try {
        const res = await fetch('/api/settings/ai');
        const json = await res.json();
        setShow(!json.settings);
      } catch {
        setShow(false);
      } finally {
        setLoading(false);
      }
    };
    checkSettings();
  }, []);

  if (loading || !show || dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 rounded-xl p-4 relative">
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground">
            Configure AI in Settings for smarter matches
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Set up your own AI provider API key to enable AI-powered resume matching, cover letter generation, and personalized job recommendations.
          </p>
          <Link
            href="/settings"
            className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Go to Settings
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
