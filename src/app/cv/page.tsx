"use client";

import { useState, useRef } from "react";
import { FileText, Download, Printer, Loader2 } from "lucide-react";

export default function CVPage() {
  const [generating, setGenerating] = useState(false);
  const [cvHtml, setCvHtml] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleGenerate = async (template?: string) => {
    setGenerating(true);
    try {
      const res = await fetch("/api/cv/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template }),
      });
      const data = await res.json();
      if (data.cv) {
        setCvHtml(atob(data.cv));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!cvHtml) return;
    const blob = new Blob([cvHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cv.html";
    a.click();
  };

  const handlePrint = () => {
    iframeRef.current?.contentWindow?.print();
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-foreground mb-8">CV Generator</h1>
      
      {!cvHtml ? (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Generate a tailored CV based on your Career-Ops profile.
          </p>
          
          <button
            onClick={() => handleGenerate()}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50 hover:bg-blue-500 transition-colors"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            {generating ? "Generating..." : "Generate CV"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Save as PDF
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download HTML
            </button>
            <button
              onClick={() => setCvHtml(null)}
              className="px-6 py-3 border border-border rounded-lg text-foreground hover:bg-muted transition-colors"
            >
              Generate New
            </button>
          </div>
          
          <div className="border border-border rounded-lg p-4 bg-muted">
            <iframe
              ref={iframeRef}
              srcDoc={cvHtml}
              className="w-full h-[600px] border border-border rounded print:hidden"
              title="CV Preview"
            />
          </div>
        </div>
      )}
    </div>
  );
}