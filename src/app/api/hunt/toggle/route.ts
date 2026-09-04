import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const { active } = await request.json();

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .update({ is_active: !!active })
      .eq('id', user.id)
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, active: !!active, profile: data[0] });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Hunt Toggle error:", error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
