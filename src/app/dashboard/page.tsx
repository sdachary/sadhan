"use client";

import { useState } from "react";
import { Briefcase, FileText, Search, Sparkles } from "lucide-react";
import type { EvaluationResult } from "@/lib/career-ops/types";

export default function DashboardPage() {
  const [evaluating, setEvaluating] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [generatingCv, setGeneratingCv] = useState(false);
  const [jobUrl, setJobUrl] = useState("");
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const handleEvaluate = async () => {
    if (!jobUrl) return;
    setEvaluating(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobUrl }),
      });
      const data = await res.json();
      setResult(data.evaluation);
    } catch (error) {
      console.error(error);
    } finally {
      setEvaluating(false);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    try {
      await fetch("/api/scan", { method: "POST" });
    } catch (error) {
      console.error(error);
    } finally {
      setScanning(false);
    }
  };

  const handleGenerateCV = async () => {
    setGeneratingCv(true);
    try {
      const res = await fetch("/api/cv/generate", { method: "POST" });
      const data = await res.json();
      if (data.cv) {
        const blob = new Blob([atob(data.cv)], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingCv(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Career Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <button
          onClick={handleScan}
          disabled={scanning}
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <Search className="w-8 h-8" />
          <span>{scanning ? "Scanning..." : "Scan Jobs"}</span>
        </button>
        
        <button
          onClick={handleGenerateCV}
          disabled={generatingCv}
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <FileText className="w-8 h-8" />
          <span>{generatingCv ? "Generating..." : "Generate CV"}</span>
        </button>
        
        <a
          href="/applications"
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <Briefcase className="w-8 h-8" />
          <span>View Applications</span>
        </a>
      </div>
      
      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Evaluate Job
        </h2>
        
        <div className="flex gap-2 mb-4">
          <input
            type="url"
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
            placeholder="Paste job URL here..."
            className="flex-1 p-3 border rounded-lg"
          />
          <button
            onClick={handleEvaluate}
            disabled={evaluating || !jobUrl}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50"
          >
            {evaluating ? "Evaluating..." : "Evaluate"}
          </button>
        </div>
        
        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold">Match Score</span>
              <span className={`text-2xl font-bold ${
                result.matchScore >= 70 ? "text-green-600" :
                result.matchScore >= 50 ? "text-yellow-600" : "text-red-600"
              }`}>
                {result.matchScore}%
              </span>
            </div>
            <p className="text-gray-600">{result.tldr}</p>
          </div>
        )}
      </div>
    </div>
  );
}