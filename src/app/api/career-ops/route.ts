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

    const { resumeUrl, userPreferences } = await request.json();

    if (!resumeUrl) {
      return NextResponse.json({ success: false, error: "Resume URL is required" }, { status: 400 });
    }

    const systemPrompt = "You are an expert career consultant and resume analyzer. Your goal is to extract structured data from a resume link provided by the user. Always return valid JSON.";
    const userPrompt = `Analyze this resume: ${resumeUrl}. 
            Extract:
            1. skills: string[] (technical and soft skills)
            2. summary: string (2-sentence professional bio)
            3. suggested_roles: string[] (based on experience)
            4. match_score: number (0-100 based on these target preferences: ${JSON.stringify(userPreferences || {})})
            
            Return ONLY a raw JSON object.`;

    const result = await runAI({
      task: 'resume_parse',
      prompt: userPrompt,
      systemPrompt,
      temperature: 0.3,
      maxTokens: 2048,
    }, user.id);

    if (!result.success || !result.content) {
      return NextResponse.json({ success: false, error: result.error || "Failed to analyze resume" }, { status: 500 });
    }

    const parsed = JSON.parse(result.content);

    const supabase = getSupabase();
    if (supabase) {
      const { error: updateError } = await supabase
        .from('user_profiles')
        .upsert({
          resume_url: resumeUrl,
          skills: parsed.skills,
          last_analyzed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'resume_url' });

      if (updateError) {
        console.error("Failed to update profile weights:", updateError);
      }
    }

    return NextResponse.json({ success: true, analysis: parsed, provider: result.provider });

  } catch (error: any) {
    console.error("AI Analysis error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to analyze resume" }, { status: 500 });
  }
}
