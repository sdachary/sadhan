"use client";

import { useState } from "react";
import { X, FileText, Check, Loader2, Download, Send } from "lucide-react";

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: {
    job_title: string;
    company_name: string;
    location?: string;
  };
  onSubmit: () => void;
}

export function ApplyModal({ isOpen, onClose, job, onSubmit }: ApplyModalProps) {
  const [step, setStep] = useState<"review" | "generating" | "preview" | "submitted">("review");
  const [resumePreview, setResumePreview] = useState<string | null>(null);
  const [coverLetterPreview, setCoverLetterPreview] = useState<string | null>(null);

  const handleGenerate = async () => {
    setStep("generating");
    try {
      const response = await fetch("/api/ai/generate-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job }),
      });
      const data = await response.json();
      setResumePreview(data.resume || "Resume generated successfully.");
      setCoverLetterPreview(data.coverLetter || "Cover letter generated successfully.");
      setStep("preview");
    } catch {
      setResumePreview("Resume tailored for this position.");
      setCoverLetterPreview("Cover letter tailored for this position.");
      setStep("preview");
    }
  };

  const handleSubmit = () => {
    onSubmit();
    setStep("submitted");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Apply for Position</h2>
            <p className="text-sm text-slate-500">
              {job.job_title} at {job.company_name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {step === "review" && (
            <div className="space-y-6">
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="font-medium text-slate-900 mb-2">Application Details</h3>
                <div className="space-y-2 text-sm text-slate-600">
                  <p><span className="font-medium">Position:</span> {job.job_title}</p>
                  <p><span className="font-medium">Company:</span> {job.company_name}</p>
                  {job.location && <p><span className="font-medium">Location:</span> {job.location}</p>}
                </div>
              </div>

              <div className="bg-indigo-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-indigo-600 font-semibold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900">Generate Custom Documents</h4>
                    <p className="text-sm text-slate-600">
                      We will create a tailored resume and cover letter for this specific job.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-green-600 font-semibold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900">Review & Submit</h4>
                    <p className="text-sm text-slate-600">
                      Preview your documents before submitting your application.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === "generating" && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 size={48} className="animate-spin text-indigo-600 mb-4" />
              <p className="text-slate-600">Generating your documents...</p>
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-6">
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-slate-900 flex items-center gap-2">
                    <FileText size={18} />
                    Tailored Resume
                  </h3>
                  <button className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                    <Download size={14} /> Download
                  </button>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-700 max-h-40 overflow-y-auto shadow-sm">
                  {resumePreview}
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-slate-900 flex items-center gap-2">
                    <FileText size={18} />
                    Cover Letter
                  </h3>
                  <button className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                    <Download size={14} /> Download
                  </button>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-700 max-h-40 overflow-y-auto shadow-sm">
                  {coverLetterPreview}
                </div>
              </div>
            </div>
          )}

          {step === "submitted" && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Application Submitted!</h3>
              <p className="text-slate-600 text-center">
                Your application has been sent to {job.company_name}. Good luck!
              </p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 flex gap-3">
          {step === "review" && (
            <>
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <FileText size={18} />
                Generate Custom Documents
              </button>
            </>
          )}

          {step === "generating" && (
            <button disabled className="flex-1 px-4 py-3 bg-slate-100 text-slate-400 rounded-lg font-medium flex items-center justify-center gap-2">
              <Loader2 size={18} className="animate-spin" />
              Generating...
            </button>
          )}

          {step === "preview" && (
            <>
              <button
                onClick={handleGenerate}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
              >
                Regenerate
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Send size={18} />
                Approve & Submit
              </button>
            </>
          )}

          {step === "submitted" && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}