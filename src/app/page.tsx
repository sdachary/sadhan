"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Upload, FileText, CheckCircle, Briefcase, 
  Clock, Eye, XCircle, Sparkles, Search,
  ArrowRight, Shield, Globe, Terminal as TerminalIcon,
  Circle
} from "lucide-react";

const applicationSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  jobUrl: z.string().url().optional().or(z.literal("")),
  coverLetter: z.string().optional(),
  notes: z.string().optional(),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

interface Application {
  id: string;
  company_name: string;
  job_title: string;
  job_url: string | null;
  status: string;
  applied_at: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  FOUND: { label: "Discovery", color: "text-blue-400", icon: Search },
  APPLIED: { label: "Applied", color: "text-emerald-400", icon: Clock },
  VIEWED: { label: "Interacted", color: "text-purple-400", icon: Eye },
  INTERVIEW: { label: "Engagement", color: "text-orange-400", icon: Briefcase },
  OFFER: { label: "Objective Met", color: "text-emerald-500", icon: CheckCircle },
  REJECTED: { label: "Terminated", color: "text-rose-400", icon: XCircle },
};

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
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Sovereign Header Section */}
      <section className="mb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-mono border border-emerald-500/20 uppercase tracking-widest">
                System Active
              </span>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                Lat: 28.6139° N | Lng: 77.2090° E
              </span>
            </div>
            <h2 className="text-5xl text-display mb-2">Operation Unnati</h2>
            <p className="text-muted-foreground text-mono uppercase tracking-[0.2em] text-sm">
              Accelerated Career Acquisition Protocol
            </p>
          </div>
          
          <div className="flex gap-1 p-1 bg-muted/30 border border-border">
            <button
              onClick={() => setActiveTab("apply")}
              className={`px-8 py-3 text-xs font-mono uppercase tracking-widest transition-all ${
                activeTab === "apply"
                  ? "bg-accent text-white shadow-lg shadow-emerald-500/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              [ Initialize ]
            </button>
            <button
              onClick={() => {
                setActiveTab("track");
                fetchApplications();
              }}
              className={`px-8 py-3 text-xs font-mono uppercase tracking-widest transition-all ${
                activeTab === "track"
                  ? "bg-accent text-white shadow-lg shadow-emerald-500/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              [ Monitor ]
            </button>
          </div>
        </div>
      </section>

      {activeTab === "apply" ? (
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Main Form Area */}
          <div className="lg:col-span-7 space-y-12">
            <div className="sovereign-card p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <TerminalIcon size={120} />
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-10">
                  <div className="w-1.5 h-1.5 bg-accent" />
                  <h3 className="text-xl text-display">Target Acquisition</h3>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Company Identifier
                      </label>
                      <input
                        {...register("companyName")}
                        className="w-full bg-background/50 border border-border px-4 py-4 focus:border-accent focus:ring-0 transition-colors text-sm font-mono"
                        placeholder="ENTITY NAME"
                      />
                      {errors.companyName && (
                        <p className="text-rose-500 text-[10px] font-mono mt-1">{errors.companyName.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Mission Role
                      </label>
                      <input
                        {...register("jobTitle")}
                        className="w-full bg-background/50 border border-border px-4 py-4 focus:border-accent focus:ring-0 transition-colors text-sm font-mono"
                        placeholder="POSITION TITLE"
                      />
                      {errors.jobTitle && (
                        <p className="text-rose-500 text-[10px] font-mono mt-1">{errors.jobTitle.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      Source URL
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <input
                        {...register("jobUrl")}
                        className="w-full bg-background/50 border border-border pl-12 pr-4 py-4 focus:border-accent focus:ring-0 transition-colors text-sm font-mono"
                        placeholder="HTTPS://TARGET-LISTING.COM/..."
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Asset Deployment (Resume)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        className="hidden"
                        id="resume-upload"
                      />
                      <label
                        htmlFor="resume-upload"
                        className="flex flex-col items-center justify-center gap-2 w-full py-8 border border-border border-dashed hover:border-accent hover:bg-accent/5 cursor-pointer transition-all"
                      >
                        <Upload size={24} className={resumeFile ? "text-accent" : "text-muted-foreground"} />
                        <span className="text-[10px] font-mono uppercase tracking-widest">
                          {resumeFile ? resumeFile.name : "Select Asset"}
                        </span>
                      </label>
                    </div>

                    <div className="space-y-4">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Operational Intent
                      </label>
                      <textarea
                        {...register("coverLetter")}
                        rows={3}
                        className="w-full bg-background/50 border border-border px-4 py-4 focus:border-accent focus:ring-0 transition-colors text-sm font-mono resize-none"
                        placeholder="Brief statement..."
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || uploading}
                    className="w-full py-5 bg-accent text-white font-mono uppercase tracking-[0.3em] text-xs transition-all hover:bg-emerald-600 shadow-xl shadow-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {submitting || uploading ? "Processing..." : (
                      <span className="flex items-center justify-center gap-3">
                        Execute Application <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-5 space-y-8">
            {/* Action Card: Scan Now */}
            <div className="sovereign-card p-8 border-l-4 border-l-accent">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <Search size={20} className="text-accent" />
                  <h3 className="text-sm font-mono uppercase tracking-widest">System Scan</h3>
                </div>
                <div className="flex gap-1">
                  <Circle size={8} className="fill-emerald-500 text-emerald-500" />
                  <Circle size={8} className="fill-muted-foreground/20 text-muted-foreground/20" />
                </div>
              </div>
              
              <div className="space-y-6 mb-8 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                <div className="flex justify-between border-b border-border pb-2">
                  <span>Targets Identified</span>
                  <span className="text-foreground">{applications.filter(a => a.status === 'Found').length}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span>Current Vector</span>
                  <span className="text-foreground">Global Remote</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span>System load</span>
                  <span className="text-emerald-500">Nominal</span>
                </div>
              </div>

              <button 
                onClick={handleSearchJobs}
                disabled={!isHuntActive}
                className="w-full py-3 border border-accent text-accent hover:bg-accent hover:text-white transition-all text-[10px] font-mono uppercase tracking-widest disabled:opacity-30"
              >
                [ Initialize Scan Sequence ]
              </button>
            </div>

            {/* Status Card: Automation */}
            <div className="sovereign-card p-8 bg-muted/20">
              <div className="flex items-center gap-3 mb-6">
                <Shield size={20} className="text-accent" />
                <h3 className="text-sm font-mono uppercase tracking-widest">Auto-Hunt Core</h3>
              </div>
              
              <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
                The Career Acceleration Protocol (CAP) is currently monitoring 14 major job boards for high-relevance matches.
              </p>

              <div className="flex items-center gap-4 p-4 border border-border bg-background/50">
                <div className={`w-3 h-3 rounded-full ${isHuntActive ? 'bg-accent animate-pulse' : 'bg-muted-foreground'}`} />
                <div className="flex-1">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground leading-none mb-1">
                    Hunt Status
                  </div>
                  <div className="text-xs font-mono uppercase text-foreground">
                    {isHuntActive ? "Monitoring active" : "Protocol Standby"}
                  </div>
                </div>
                <button 
                   onClick={async () => {
                    const newActive = !isHuntActive;
                    setIsHuntActive(newActive);
                    await fetch("/api/hunt/toggle", {
                      method: "POST",
                      body: JSON.stringify({ resumeUrl: currentResumeUrl, active: newActive })
                    });
                  }}
                  className="px-4 py-2 bg-foreground text-background text-[10px] font-mono uppercase tracking-widest hover:bg-accent transition-colors"
                >
                  {isHuntActive ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            {/* Pro Tip */}
            <div className="p-8 border border-accent/20 bg-accent/5">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles size={20} className="text-accent" />
                <h3 className="text-sm font-mono uppercase tracking-widest text-accent">Optimization Hint</h3>
              </div>
              <p className="text-xs text-emerald-400/70 leading-relaxed font-mono italic">
                &quot;Deploying unique cover letters increased target engagement by 42% in recent operations.&quot;
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Tracker View */
        <div className="sovereign-card p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-border pb-8">
            <div>
              <h3 className="text-2xl text-display mb-1">Mission Log</h3>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                Real-time tracking of active job acquisition threads
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {Object.keys(statusConfig).map((status) => (
                <div
                  key={status}
                  className="px-3 py-1 text-[9px] font-mono uppercase tracking-widest border border-border text-muted-foreground"
                >
                  {status}
                </div>
              ))}
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="text-center py-32 space-y-6">
              <TerminalIcon size={48} className="text-muted/30 mx-auto" />
              <div className="space-y-2">
                <p className="text-display text-xl text-muted-foreground">Log Empty</p>
                <p className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest">
                  No active application threads detected in system
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => {
                const config = statusConfig[app.status] || { 
                  label: app.status, 
                  color: "text-muted-foreground", 
                  icon: TerminalIcon 
                };
                const Icon = config.icon;
                
                return (
                  <div
                    key={app.id}
                    className="group border border-border p-6 hover:border-accent transition-all hover:bg-accent/[0.02]"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 border border-border flex items-center justify-center bg-muted/20 group-hover:border-accent/40 group-hover:bg-accent/5 transition-all text-xl font-display">
                          {(app.company_name || "?").charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="text-lg text-display leading-none">{app.job_title}</h4>
                            <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-current ${config.color} opacity-80`}>
                              {config.label}
                            </span>
                          </div>
                          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">{app.company_name}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-8">
                        <div className="hidden md:block text-right">
                          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Deployed On</div>
                          <div className="text-xs font-mono">{app.applied_at ? new Date(app.applied_at).toLocaleDateString() : "N/A"}</div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                           <Icon size={18} className={`${config.color}`} />
                           <button className="p-3 border border-border hover:border-accent hover:text-accent transition-colors">
                              <ArrowRight size={16} />
                           </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}