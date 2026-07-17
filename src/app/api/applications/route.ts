import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


async function generateJobHash(jobUrl: string | null, companyName: string, jobTitle: string): Promise<string> {
  const str = `${jobUrl || ''}|${companyName}|${jobTitle}`.toLowerCase();
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
    .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from('applications').select('*', { count: 'exact' });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error, count } = await query
      .order('applied_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      data: data || [],
      count: count || 0,
      limit,
      offset
    });

  } catch (error: any) {
    console.error("Applications GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      user_id,
      company_name, 
      job_title, 
      job_url, 
      location, 
      salary_range,
      source,
      cover_letter,
      notes
    } = body;

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!user_id || !company_name || !job_title) {
      return NextResponse.json({ error: "user_id, company_name, and job_title are required" }, { status: 400 });
    }

    const job_hash = await generateJobHash(job_url, company_name, job_title);

    const { data: existing } = await supabase
      .from('applications')
      .select('id')
      .eq('job_hash', job_hash)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json({ error: "Duplicate application exists", duplicate_id: existing[0].id }, { status: 409 });
    }

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('applications')
      .insert({
        user_id,
        company_name,
        job_title,
        job_url: job_url || null,
        location: location || null,
        salary_range: salary_range || null,
        source: source || null,
        cover_letter: cover_letter || null,
        notes: notes || null,
        status: 'FOUND',
        job_hash,
        applied_at: now,
        updated_at: now
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data }, { status: 201 });

  } catch (error: any) {
    console.error("Applications POST error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status, notes, cover_letter } = body;

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!id) {
      return NextResponse.json({ error: "Application ID is required" }, { status: 400 });
    }

    const updates: Record<string, string> = { updated_at: new Date().toISOString() };
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (cover_letter !== undefined) updates.cover_letter = cover_letter;

    const { data, error } = await supabase
      .from('applications')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Sync status change to Paca
    if (status && data) {
      const { syncApplication } = await import('@/lib/paca-sync');
      syncApplication({
        id: data.id,
        company_name: data.company_name,
        job_title: data.job_title,
        status: data.status,
        job_url: data.job_url,
        location: data.location,
        match_score: data.match_score,
      }).catch((e) => { console.error('Paca sync failed:', e); });
    }

    return NextResponse.json({ success: true, data });

  } catch (error: any) {
    console.error("Applications PATCH error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!id) {
      return NextResponse.json({ error: "Application ID is required" }, { status: 400 });
    }

    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Applications DELETE error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
