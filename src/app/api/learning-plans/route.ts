import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { createLearningPlan } from "@/lib/career-ops/learning-plan";
export const runtime = "edge";

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const includeArchived = searchParams.get("archived") === "true";

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from("learning_plans").select("*").eq("user_id", user.id);

    if (!includeArchived) {
      query = query.eq("is_archived", false);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, data: data || [] });
  } catch (error: any) {
    console.error("Learning plans GET error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, targetRole, gapRequirements, missingSkills, experienceLevel, preferredRoles } = body;

    if (!title) {
      return NextResponse.json({ success: false, error: "title is required" }, { status: 400 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let gaps = body.gaps;
    let weeklyPlan = body.weeklyPlan;
    let difficulty = body.difficulty || "beginner";
    let totalDuration = body.totalDuration || "1 month";
    let prerequisites = body.prerequisites || [];

    if (!gaps && gapRequirements) {
      const plan = createLearningPlan(
        gapRequirements,
        missingSkills || [],
        { experienceLevel, preferredRoles }
      );
      gaps = plan.gaps;
      weeklyPlan = plan.weeklyPlan;
      difficulty = plan.difficulty;
      totalDuration = plan.totalDuration;
      prerequisites = plan.prerequisites;
    }

    if (!gaps || !weeklyPlan) {
      return NextResponse.json({
        success: false,
        error: "Provide either gaps+weeklyPlan or gapRequirements for auto-generation"
      }, { status: 400 });
    }

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("learning_plans")
      .insert({
        user_id: user.id,
        title,
        description: description || null,
        target_role: targetRole || null,
        gaps,
        weekly_plan: weeklyPlan,
        difficulty,
        total_duration: totalDuration,
        prerequisites,
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error: any) {
    console.error("Learning plans POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
