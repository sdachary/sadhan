import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { requireConsent } from "@/lib/dpdp/consent-check";
export const runtime = "edge";


const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = "google/gemini-2.0-flash-lite:free";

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

    if (!OPENROUTER_API_KEY) {
      return NextResponse.json({ 
        success: false, 
        error: "OPENROUTER_API_KEY is missing. Please add it to your environment variables." 
      }, { status: 500 });
    }

    // 1. Ask AI to analyze the resume
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://unnati-70z.pages.dev", // Optional
        "X-Title": "Unnati Job Hunter", // Optional
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: "You are an expert career consultant and resume analyzer. Your goal is to extract structured data from a resume link provided by the user. Always return valid JSON."
          },
          {
            role: "user",
            content: `Analyze this resume: ${resumeUrl}. 
            Extract:
            1. skills: string[] (technical and soft skills)
            2. summary: string (2-sentence professional bio)
            3. suggested_roles: string[] (based on experience)
            4. match_score: number (0-100 based on these target preferences: ${JSON.stringify(userPreferences || {})})
            
            Return ONLY a raw JSON object.`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    const aiData = await response.json();
    const result = JSON.parse(aiData.choices[0].message.content);

    // 2. Update the user profile in Supabase with the new findings
    const supabase = getSupabase();
    if (supabase) {
      const { error: updateError } = await supabase
        .from('user_profiles')
        .upsert({
          resume_url: resumeUrl,
          skills: result.skills,
          last_analyzed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'resume_url' });

      if (updateError) {
        console.error("Failed to update profile weights:", updateError);
      }
    }

    return NextResponse.json({ success: true, analysis: result });

  } catch (error: any) {
    console.error("AI Analysis error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to analyze resume" }, { status: 500 });
  }
}
