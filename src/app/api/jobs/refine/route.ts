import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { requireConsent } from "@/lib/dpdp/consent-check";
import { runAI } from "@/lib/ai/orchestrator";


export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const consent = await requireConsent(user.id, 'ai_processing');
    if (!consent.ok) {
      return NextResponse.json({
        success: false, error: 'AI processing consent required',
        missing: consent.missing, provider: 'OpenRouter (Gemini)',
      }, { status: 403 });
    }

    const { jobId, resumeUrl } = await request.json();

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const { data: job } = await supabase.from('applications').select('*').eq('id', jobId).single();
    const { data: profile } = await supabase.from('user_profiles').select('*').eq('resume_url', resumeUrl).single();

    if (!job || !profile) {
      return NextResponse.json({ error: "Job or Profile not found" }, { status: 404 });
    }

    const systemPrompt = "You are a top-tier recruitment specialist. Your goal is to write a highly compelling, tailored cover letter based on a user's skills and a specific job description. Always return valid JSON.";
    const userPrompt = `
            USER SKILLS: ${profile.skills.join(", ")}
            JOB TITLE: ${job.job_title}
            COMPANY: ${job.company_name}
            
            Task:
            1. Generate a professional 200-word cover letter.
            2. Generate a 1-sentence 'Impact Statement' for the application form.
            
            Return ONLY JSON: { "cover_letter": "...", "impact_statement": "..." }`;

    const result = await runAI({
      task: 'cover_letter',
      prompt: userPrompt,
      systemPrompt,
      temperature: 0.8,
      maxTokens: 2048,
    }, user.id);

    if (!result.success || !result.content) {
      return NextResponse.json({ success: false, error: result.error || "Failed to refine job" }, { status: 500 });
    }

    const parsed = JSON.parse(result.content);

    await supabase.from('applications').update({
      cover_letter: parsed.cover_letter,
      notes: parsed.impact_statement
    }).eq('id', jobId);

    return NextResponse.json({ success: true, refined: parsed, provider: result.provider });

  } catch (error: any) {
    console.error("Refinement error:", error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
