"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface EvaluationData {
  archetype: string;
  domain: string;
  function: string;
  seniority: string;
  remote: string;
  tldr: string;
  matchScore: number;
  cvMatch: {
    matched: string[];
    gaps: any[];
  };
  levelStrategy: {
    detected: string;
    plan: string;
  };
  stories: any[];
}

export default function EvaluateDetailPage() {
  const params = useParams();
  const id = params.id;
  
  const [loading, setLoading] = useState(true);
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvaluation = async () => {
      try {
        const res = await fetch(`/api/applications/${id}`);
        const data = await res.json();
        
        if (data.evaluation_data) {
          setEvaluation(data.evaluation_data);
        } else {
          setError("No evaluation data found");
        }
      } catch (err) {
        setError("Failed to load evaluation");
      } finally {
        setLoading(false);
      }
    };
    
    if (id) fetchEvaluation();
  }, [id]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!evaluation) return <div className="p-6">No data</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Job Evaluation</h1>
        <p className="text-gray-600">{evaluation.tldr}</p>
      </div>
      
      <div className="border rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Match Score</h2>
            <p className="text-gray-600">{evaluation.archetype} - {evaluation.seniority}</p>
          </div>
          <div className={`text-4xl font-bold ${
            evaluation.matchScore >= 70 ? "text-green-600" :
            evaluation.matchScore >= 50 ? "text-yellow-600" : "text-red-600"
          }`}>
            {evaluation.matchScore}%
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-2">Matched</h3>
          <ul className="space-y-1">
            {evaluation.cvMatch.matched.map((item, i) => (
              <li key={i} className="text-green-600">✓ {item}</li>
            ))}
          </ul>
        </div>
        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-2">Gaps</h3>
          <ul className="space-y-1">
            {evaluation.cvMatch.gaps.map((gap, i) => (
              <li key={i} className={`text-sm ${gap.isBlocker ? "text-red-600" : "text-yellow-600"}`}>
                {gap.requirement}
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      <div className="border rounded-lg p-4">
        <h3 className="font-semibold mb-4">STAR Stories</h3>
        {evaluation.stories.map((story, i) => (
          <div key={i} className="mb-4 p-3 bg-gray-50 rounded">
            <p className="font-medium">{story.requirement}</p>
            <p className="text-sm text-gray-600 mt-1">{story.situation}</p>
            <p className="text-sm text-gray-600">{story.action}</p>
            <p className="text-sm text-gray-600">{story.result}</p>
          </div>
        ))}
      </div>
    </div>
  );
}