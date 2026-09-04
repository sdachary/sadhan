import Link from "next/link";
import { Briefcase, ArrowRight, Search, FileText, Layers } from "lucide-react";
import { HomeDashboard } from "@/components/home/HomeDashboard";

export default function Home() {
  return (
    <>
      {/* Server-rendered marketing section — indexable, instant paint */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <section className="mb-24">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold text-foreground mb-6 leading-tight tracking-tight">
              Your Career, <span className="text-accent">Refined.</span>
            </h1>
            <p className="text-muted-foreground text-xl leading-relaxed max-w-[65ch]">
              Sadhan is your intelligent partner in navigating the modern professional landscape.
              Accelerate your growth with AI-powered search and effortless application tracking.
            </p>
          </div>
        </section>

        <section className="mb-24">
          <div className="bg-white rounded-xl p-12 text-center border border-border">
            <h2 className="text-3xl font-bold text-foreground mb-4">Start Your Journey</h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-lg mx-auto">
              Join thousands of professionals using Sadhan to find their next big opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg font-bold hover:opacity-90 transition-all shadow-sm"
              >
                <FileText className="w-5 h-5" />
                Create Account
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-muted text-foreground rounded-lg font-bold hover:bg-border transition-all"
              >
                <Layers className="w-5 h-5" />
                Sign In
              </Link>
            </div>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-8 border border-border row-span-2">
            <div className="w-12 h-12 rounded-lg bg-accent-soft flex items-center justify-center text-accent mb-6">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">AI-Powered Search</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our algorithms scan thousands of boards to find roles that align with your profile.
            </p>
          </div>
          <div className="bg-accent rounded-xl p-8 text-accent-foreground">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-6">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Smart Applications</h3>
            <p className="text-white/80 leading-relaxed">
              Tailor your pitch. Sadhan optimizes your resume for every single application.
            </p>
          </div>
          <div className="bg-white rounded-xl p-8 border border-border">
            <div className="w-12 h-12 rounded-lg bg-accent-soft flex items-center justify-center text-accent mb-6">
              <ArrowRight className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">Seamless Workflow</h3>
            <p className="text-muted-foreground leading-relaxed">
              Review and approve AI-generated applications before they are sent to employers.
            </p>
          </div>
        </section>
      </div>

      {/* Client-rendered dashboard — mounted after hydration, only visible when logged in */}
      <HomeDashboard />
    </>
  );
}
