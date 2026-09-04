import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export async function PUT(request: Request) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { ids, all } = body;

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const updateQuery = supabase.from('activities').update({ read: true }).eq('user_id', user.id);

    if (all) {
      const { error } = await updateQuery;
      if (error) throw error;
    } else if (ids && Array.isArray(ids) && ids.length > 0) {
      const { error } = await updateQuery.in('id', ids);
      if (error) throw error;
    } else {
      return NextResponse.json({ error: "Either ids (array) or all (true) is required" }, { status: 400 });
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Notifications read PUT error:", error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
