
import { useState } from "react";
import { X, FileText, Check, Loader2, Send, Sparkles, AlertTriangle } from "lucide-react";
import { ConsentGate } from "@/components/ai/ConsentGate";

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: {
    job_title: string;
    company_name: string;
    description?: string;
    location?: string;
    id?: string;
    job_url?: string;
  };
}

export function ApplyModal({ isOpen, onClose, job }: ApplyModalProps) {
  const [step, setStep] = useState<"evaluate" | "generating" | "preview" | "submitted">("evaluate");
  const [evaluation, setEvaluation] = useState<any>(null);
  const [documents, setDocuments] = useState<any>(null);
  const [error, setError] = useState('');

  const handleStart = async () => {
    setStep("generating");
    setError('');
    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id || 'unknown',
          jobTitle: job.job_title,
          jobCompany: job.company_name,
          jobDescription: job.description || '',
          jobUrl: job.job_url || '',
          confirmGenerate: true,
        }),
      });
      const data = await response.json();

      if (!data.success) {
        setError(data.error || 'Failed to process application');
        setStep("evaluate");
        return;
      }

      setEvaluation(data.evaluation);
      setDocuments(data.documents);
      setStep("preview");
    } catch {
      setError('Network error. Try again.');
      setStep("evaluate");
    }
  };

  const handleClose = () => {
    setStep("evaluate");
    setEvaluation(null);
    setDocuments(null);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleClose}
        role="button"
        tabIndex={0}
        aria-label="Close apply dialog"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClose();
          }
        }}
      />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Apply</h2>
            <p className="text-sm text-slate-500">
              {job.job_title} at {job.company_name}
            </p>
          </div>
          <button onClick={handleClose} className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-200 mb-4">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {step === "evaluate" && (
            <div className="space-y-6">
              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="font-medium text-slate-900 mb-2">Application Details</h3>
                <div className="space-y-2 text-sm text-slate-600">
                  <p><span className="font-medium">Position:</span> {job.job_title}</p>
                  <p><span className="font-medium">Company:</span> {job.company_name}</p>
                  {job.location && <p><span className="font-medium">Location:</span> {job.location}</p>}
                </div>
              </div>

              <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-200">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">AI-Powered Application</h4>
                    <p className="text-sm text-slate-600 mt-1">
                      Evaluate fit, then generate tailored resume + cover letter. All in one step.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === "generating" && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 size={48} className="animate-spin text-indigo-600 mb-4" />
              <p className="text-slate-600">Analyzing job and generating documents...</p>
              <p className="text-sm text-slate-400 mt-2">This may take 30-60 seconds</p>
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-6">
              {evaluation && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <h3 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    Job Fit Analysis
                  </h3>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`text-2xl font-bold ${
                      evaluation.matchScore >= 70 ? 'text-green-600' : evaluation.matchScore >= 50 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {evaluation.matchScore}%
                    </span>
                    <span className="text-sm text-slate-500">{evaluation.tldr}</span>
                  </div>
                  {evaluation.matched?.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Matched Skills</p>
                      <div className="flex flex-wrap gap-1">
                        {evaluation.matched.map((s: string, i: number) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {evaluation.gaps?.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Gaps</p>
                      <div className="flex flex-wrap gap-1">
                        {evaluation.gaps.map((g: any, i: number) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-xs">{g.requirement}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {documents?.resume && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-slate-900 flex items-center gap-2">
                      <FileText size={18} />
                      Tailored Resume
                    </h3>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-700 max-h-40 overflow-y-auto shadow-sm whitespace-pre-wrap">
                    {documents.resume}
                  </div>
                </div>
              )}

              {documents?.coverLetter && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-slate-900 flex items-center gap-2">
                      <FileText size={18} />
                      Cover Letter
                    </h3>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-700 max-h-40 overflow-y-auto shadow-sm whitespace-pre-wrap">
                    {documents.coverLetter}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === "submitted" && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Application Submitted!</h3>
              <p className="text-slate-600 text-center">
                Your application for {job.job_title} at {job.company_name} has been submitted.
              </p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 flex gap-3">
          {(step === "evaluate" || step === "generating") && (
            <>
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <ConsentGate feature="ai_processing">
                <button
                  onClick={handleStart}
                  disabled={step === "generating"}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
                >
                  {step === "generating" ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                  {step === "generating" ? 'Processing...' : 'Evaluate & Apply'}
                </button>
              </ConsentGate>
            </>
          )}

          {step === "preview" && (
            <>
              <button
                onClick={handleStart}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
              >
                Regenerate
              </button>
              <button
                onClick={() => setStep("submitted")}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Check size={18} />
                Approve & Submit
              </button>
            </>
          )}

          {step === "submitted" && (
            <button onClick={handleClose} className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm">
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
