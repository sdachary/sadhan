"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload, FileText, CheckCircle, Briefcase, Clock, Eye, XCircle, Sparkles, Search } from "lucide-react";

const applicationSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  jobUrl: z.string().url().optional().or(z.literal("")),
  coverLetter: z.string().optional(),
  notes: z.string().optional(),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

const statusColors: Record<string, string> = {
  FOUND: "bg-black text-white",
  APPLIED: "bg-black text-white",
  VIEWED: "bg-white text-black border-2 border-black",
  INTERVIEW: "bg-black text-white",
  OFFER: "bg-black text-white",
  REJECTED: "bg-white text-black border-2 border-black",
};

const statusIcons: Record<string, React.ReactNode> = {
  FOUND: <FileText className="w-4 h-4" />,
  APPLIED: <Clock className="w-4 h-4" />,
  VIEWED: <Eye className="w-4 h-4" />,
  INTERVIEW: <Briefcase className="w-4 h-4" />,
  OFFER: <CheckCircle className="w-4 h-4" />,
  REJECTED: <XCircle className="w-4 h-4" />,
};

interface Application {
  id: string;
  company_name: string;
  job_title: string;
  job_url: string | null;
  status: string;
  applied_at: string;
}

export default function Home() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [activeTab, setActiveTab] = useState<"apply" | "track">("apply");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isHuntActive, setIsHuntActive] = useState(false);
  const [currentResumeUrl, setCurrentResumeUrl] = useState<string>("");

  useEffect(() => {
    const initProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data.profile) {
          setIsHuntActive(data.profile.is_active || false);
          setCurrentResumeUrl(data.profile.resume_url || "");
        }
        fetchApplications();
      } catch (err) {
        console.error("Profile init error:", err);
      }
    };
    initProfile();
  }, []);

  const handleSearchJobs = async () => {
    if (!currentResumeUrl) return;
    try {
      await fetch("/api/jobs/search", {
        method: "POST",
        body: JSON.stringify({ resumeUrl: currentResumeUrl })
      });
      fetchApplications();
    } catch (error) {
      console.error("Discovery error:", error);
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
  });

  const fetchApplications = async () => {
    try {
      const res = await fetch("/api/applications?limit=100");
      const response = await res.json();
      setApplications(response.data || []);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    }
  };

  const onSubmit = async (data: ApplicationFormData) => {
    setSubmitting(true);
    try {
      let resumeUrl = null;
      if (resumeFile) {
        setUploading(true);
        const formData = new FormData();
        formData.append("file", resumeFile);
        const uploadRes = await fetch("/api/resume/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        resumeUrl = uploadData.url;
        setUploading(false);
      }

      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          company_name: data.companyName,
          job_title: data.jobTitle,
          job_url: data.jobUrl,
          cover_letter: data.coverLetter,
          notes: data.notes,
          resumeUrl, 
          status: "APPLIED" 
        }),
      });

      reset();
      setResumeFile(null);
      setActiveTab("track");
      fetchApplications();
    } catch (error) {
      console.error("Failed to submit application:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black font-body">
      <header className="border-b-4 border-black bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 border-2 border-black flex items-center justify-center">
              <Sparkles size={24} strokeWidth={1.5} className="text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-display tracking-tight">Unnati</h1>
              <p className="text-xs font-mono uppercase tracking-widest text-gray-500">Career Acceleration Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 border-2 border-black px-4 py-2">
              <span className="text-xs font-mono uppercase tracking-widest">Automatic Hunt</span>
              <button 
                onClick={async () => {
                  const newActive = !isHuntActive;
                  setIsHuntActive(newActive);
                  await fetch("/api/hunt/toggle", {
                    method: "POST",
                    body: JSON.stringify({ resumeUrl: currentResumeUrl, active: newActive })
                  });
                }}
                className={`w-6 h-6 border-2 border-black transition-all duration-100 ${isHuntActive ? 'bg-black' : 'bg-white'}`}
              >
                {isHuntActive && <CheckCircle size={16} strokeWidth={2} className="text-white" />}
              </button>
            </div>

            <nav className="flex border-2 border-black">
              <button
                onClick={() => setActiveTab("apply")}
                className={`px-6 py-3 text-sm font-display uppercase tracking-widest transition-all duration-100 ${
                  activeTab === "apply"
                    ? "bg-black text-white"
                    : "bg-white text-black hover:bg-black hover:text-white"
                }`}
              >
                Apply
              </button>
              <button
                onClick={() => {
                  setActiveTab("track");
                  fetchApplications();
                }}
                className={`px-6 py-3 text-sm font-display uppercase tracking-widest transition-all duration-100 border-l-2 border-black ${
                  activeTab === "track"
                    ? "bg-black text-white"
                    : "bg-white text-black hover:bg-black hover:text-white"
                }`}
              >
                Track
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 lg:px-12 py-12">
        {activeTab === "apply" ? (
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="border-2 border-black p-8">
              <h2 className="text-3xl font-display tracking-tight mb-8">New Application</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <label className="block text-sm font-mono uppercase tracking-widest mb-2">
                    Company Name *
                  </label>
                  <input
                    {...register("companyName")}
                    className="w-full px-4 py-3 border-2 border-black text-black placeholder-gray-400 focus:outline-none focus:border-b-4"
                    placeholder="e.g., Google, Microsoft"
                  />
                  {errors.companyName && (
                    <p className="text-black text-sm mt-1">{errors.companyName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-mono uppercase tracking-widest mb-2">
                    Job Title *
                  </label>
                  <input
                    {...register("jobTitle")}
                    className="w-full px-4 py-3 border-2 border-black text-black placeholder-gray-400 focus:outline-none focus:border-b-4"
                    placeholder="e.g., Senior Software Engineer"
                  />
                  {errors.jobTitle && (
                    <p className="text-black text-sm mt-1">{errors.jobTitle.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-mono uppercase tracking-widest mb-2">
                    Job URL
                  </label>
                  <input
                    {...register("jobUrl")}
                    className="w-full px-4 py-3 border-2 border-black text-black placeholder-gray-400 focus:outline-none focus:border-b-4"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-mono uppercase tracking-widest mb-2">
                    Resume
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label
                      htmlFor="resume-upload"
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-black border-dashed text-black hover:bg-black hover:text-white cursor-pointer transition-all duration-100"
                    >
                      <Upload size={20} strokeWidth={1.5} />
                      {resumeFile ? resumeFile.name : "Upload Resume (PDF, DOC)"}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-mono uppercase tracking-widest mb-2">
                    Cover Letter
                  </label>
                  <textarea
                    {...register("coverLetter")}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-black text-black placeholder-gray-400 focus:outline-none focus:border-b-4 resize-none"
                    placeholder="Brief cover letter or notes..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-mono uppercase tracking-widest mb-2">
                    Notes
                  </label>
                  <textarea
                    {...register("notes")}
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-black text-black placeholder-gray-400 focus:outline-none focus:border-b-4 resize-none"
                    placeholder="Additional notes..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="w-full py-4 bg-black text-white font-display uppercase tracking-widest hover:bg-white hover:text-black border-2 border-black transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting || uploading ? "Submitting..." : "Submit Application →"}
                </button>
              </form>
            </div>

            <div className="space-y-8">
              <div className="border-2 border-black p-8">
                <h3 className="text-xl font-display tracking-tight mb-6">Why Unnati?</h3>
                <ul className="space-y-4 text-gray-600">
                  <li className="flex items-start gap-3">
                    <CheckCircle size={20} strokeWidth={1.5} className="text-black mt-0.5" />
                    <span className="font-body">Track all your job applications in one place</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle size={20} strokeWidth={1.5} className="text-black mt-0.5" />
                    <span className="font-body">Upload and manage resumes per application</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle size={20} strokeWidth={1.5} className="text-black mt-0.5" />
                    <span className="font-body">Track status from Applied to Offer</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle size={20} strokeWidth={1.5} className="text-black mt-0.5" />
                    <span className="font-body">Integrated with career-ops for AI-powered applications</span>
                  </li>
                </ul>
              </div>

              <div className="border-2 border-black p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-display tracking-tight">Hunt Progress</h3>
                  <button 
                    onClick={handleSearchJobs}
                    disabled={!isHuntActive}
                    className="text-xs font-mono uppercase tracking-widest border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-100 disabled:opacity-50"
                  >
                    <Search size={14} strokeWidth={1.5} className="inline mr-2" />
                    Scan Now
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-black">
                    <span className="text-sm font-mono uppercase tracking-widest text-gray-500">Jobs Found Today</span>
                    <span className="text-xl font-display">{applications.filter(a => a.status === 'Found').length}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-black">
                    <span className="text-sm font-mono uppercase tracking-widest text-gray-500">Hunt Sensitivity</span>
                    <span className="text-xl font-display">Balanced</span>
                  </div>
                  <div className="pt-4">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-3">Automation Status</p>
                    <div className="flex items-center gap-3 border-2 border-black px-4 py-3">
                       <div className={`w-3 h-3 ${isHuntActive ? 'bg-black' : 'bg-gray-300'}`} />
                       <span className="text-sm font-mono uppercase tracking-widest">
                          {isHuntActive ? "Monitoring Job Boards..." : "Automation Paused"}
                       </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-2 border-black p-8 bg-black text-white">
                <div className="flex items-center gap-3 mb-3">
                  <Sparkles size={24} strokeWidth={1.5} className="text-white" />
                  <h3 className="text-xl font-display">Pro Tip</h3>
                </div>
                <p className="font-body text-gray-300">
                  Use the career-ops integration to auto-fill application forms with AI.
                  Your data stays local and secure.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="border-2 border-black p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-display tracking-tight">Your Applications</h2>
              <div className="flex gap-2">
                {["APPLIED", "VIEWED", "INTERVIEW", "OFFER", "REJECTED"].map((status) => (
                  <span
                    key={status}
                    className="px-3 py-1 text-xs font-mono uppercase tracking-widest border border-black"
                  >
                    {status}
                  </span>
                ))}
              </div>
            </div>

            {applications.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-gray-300">
                <Briefcase size={64} strokeWidth={1} className="text-gray-300 mx-auto mb-4" />
                <p className="text-xl font-display text-gray-500">No applications yet</p>
                <p className="text-sm font-mono text-gray-400 mt-2">Start applying to see your progress here</p>
              </div>
            ) : (
              <div className="space-y-0 divide-y-2 divide-black">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between py-6 hover:bg-black hover:text-white transition-all duration-100 px-4 -mx-4"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 border-2 border-black flex items-center justify-center font-display text-lg">
                        {(app.company_name || "?").charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-lg font-display">{app.job_title}</h4>
                        <p className="text-sm font-mono text-gray-500">{app.company_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-5">
                      <span className={`px-4 py-2 text-xs font-mono uppercase tracking-widest border border-black ${app.status === 'REJECTED' ? 'bg-white text-black' : 'bg-black text-white'}`}>
                        {app.status}
                      </span>
                      <span className="text-xs font-mono text-gray-500 w-24">
                        {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : "N/A"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t-4 border-black mt-12">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-8 flex items-center justify-between">
          <div className="text-xs font-mono uppercase tracking-widest text-gray-500">
            Unnati Career Platform
          </div>
          <div className="text-xs font-mono uppercase tracking-widest text-gray-500">
            {applications.length} Applications
          </div>
        </div>
      </footer>
    </div>
  );
}