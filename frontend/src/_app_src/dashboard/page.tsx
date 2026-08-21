"use client";

import { useState, useEffect } from "react";
import { Briefcase, FileText, Search, Sparkles, ExternalLink, ChevronDown, ChevronUp, Columns3 } from "lucide-react";
import Link from "next/link";

interface Listing {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  posted_at: string;
  fetched_at: string;
  match_score: number | null;
  eval_score: number | null;
}

interface AIEval {
  archetype: string;
  domain: string;
  function: string;
  seniority: string;
  remote: string;
  matchScore: number;
  tldr: string;
  blocks: Record<string, string>;
  riskSummary: string;
  coverLetter: string;
}

export default function DashboardPage() {
  const [evaluating, setEvaluating] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [jobUrl, setJobUrl] = useState("");
  const [result, setResult] = useState<AIEval | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [expandedBlocks, setExpandedBlocks] = useState<Set<string>>(new Set());
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const [applying, setApplying] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/jobs/listings?limit=20&sort=eval_score")
      .then(r => r.json())
      .then(d => setListings(d.data || []))
      .catch(() => {});
  }, []);

  const handleApply = async (job: Listing) => {
    setApplying(job.id);
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_id: job.id,
          company_name: job.company,
          job_title: job.title,
          job_url: job.url,
        }),
      });
      window.open(job.url, "_blank");
    } finally {
      setApplying(null);
    }
  };

  const handleEvaluate = async (url?: string, title?: string, company?: string) => {
    const targetUrl = url || jobUrl;
    if (!targetUrl) return;
    setEvaluating(true);
    setResult(null);
    try {
      const body: Record<string, string> = { jobUrl: targetUrl };
      if (title) body.jobTitle = title;
      if (company) body.companyName = company;

      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error(error);
    } finally {
      setEvaluating(false);
    }
  };

  const toggleBlock = (key: string) => {
    const next = new Set(expandedBlocks);
    if (next.has(key)) next.delete(key); else next.add(key);
    setExpandedBlocks(next);
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Career Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Link href="/jobs" className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2">
          <Search className="w-8 h-8" />
          <span>Search Jobs</span>
        </Link>
        <Link href="/cv"
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <FileText className="w-8 h-8" />
          <span>Generate CV</span>
        </Link>
        <Link href="/applications" className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2">
          <Briefcase className="w-8 h-8" />
          <span>Applications</span>
        </Link>
        <Link href="/applications?board=1" className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2">
          <Columns3 className="w-8 h-8" />
          <span>Kanban Board</span>
        </Link>
      </div>

      {listings.length > 0 && (
        <div className="border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Recent Scans</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {listings.slice(0, 20).map(job => (
              <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{job.title}</p>
                  <p className="text-sm text-gray-500 truncate">{job.company}{job.location ? ` · ${job.location}` : ''}</p>
                </div>
                <div className="flex items-center gap-3 ml-4 shrink-0">
                  {job.eval_score != null && (
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      job.eval_score >= 30 ? "bg-green-100 text-green-800" :
                      job.eval_score >= 15 ? "bg-yellow-100 text-yellow-800" :
                      "bg-gray-200 text-gray-600"
                    }`}>
                      {job.eval_score}
                    </span>
                  )}
                  <a href={job.url} target="_blank" rel="noopener noreferrer"
                    className="p-2 text-gray-500 hover:text-blue-600">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button onClick={() => handleApply(job)}
                    disabled={applying === job.id}
                    className="px-3 py-1 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                    {applying === job.id ? "Saving..." : "Apply"}
                  </button>
                  <button onClick={() => handleEvaluate(job.url, job.title, job.company)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Evaluate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Evaluate Job
        </h2>

        <div className="flex gap-2 mb-4">
          <input type="url" value={jobUrl} onChange={e => setJobUrl(e.target.value)}
            placeholder="Paste job URL here..."
            className="flex-1 p-3 border rounded-lg" />
          <button onClick={() => handleEvaluate()} disabled={evaluating || !jobUrl}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50">
            {evaluating ? "Evaluating..." : "Evaluate"}
          </button>
        </div>

        {result && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <span className="text-lg font-semibold">Match Score</span>
                <p className="text-sm text-gray-500">{result.tldr}</p>
              </div>
              <span className={`text-2xl font-bold ${
                result.matchScore >= 70 ? "text-green-600" :
                result.matchScore >= 50 ? "text-yellow-600" : "text-red-600"
              }`}>
                {result.matchScore}%
              </span>
            </div>

            {result.archetype && (
              <div className="flex flex-wrap gap-2 text-sm">
                <span className="px-2 py-1 bg-blue-100 rounded">{result.archetype}</span>
                <span className="px-2 py-1 bg-gray-100 rounded">{result.seniority}</span>
                <span className="px-2 py-1 bg-gray-100 rounded">{result.remote}</span>
              </div>
            )}

            {result.blocks && Object.entries(result.blocks).map(([key, val]) => (
              <div key={key} className="border rounded-lg">
                <button onClick={() => toggleBlock(key)}
                  className="w-full flex items-center justify-between p-3 text-left font-medium hover:bg-gray-50">
                  <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  {expandedBlocks.has(key) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {expandedBlocks.has(key) && (
                  <div className="p-3 pt-0 text-sm text-gray-600 whitespace-pre-wrap">{val}</div>
                )}
              </div>
            ))}

            {result.riskSummary && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="font-medium text-red-800 mb-1">Risk Summary</p>
                <p className="text-sm text-red-600">{result.riskSummary}</p>
              </div>
            )}

            {result.coverLetter && (
              <div>
                <button onClick={() => setShowCoverLetter(!showCoverLetter)}
                  className="text-blue-600 text-sm font-medium">
                  {showCoverLetter ? 'Hide' : 'Show'} Cover Letter Draft
                </button>
                {showCoverLetter && (
                  <div className="mt-2 p-4 bg-white border rounded-lg text-sm whitespace-pre-wrap">
                    {result.coverLetter}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
