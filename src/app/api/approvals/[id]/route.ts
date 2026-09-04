import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: "Valid status required (approved or rejected)" }, { status: 400 });
    }

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const { data: approval, error: fetchError } = await supabase
      .from('approval_queue')
      .select('job_id, user_id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (fetchError || !approval) {
      return NextResponse.json({ error: "Approval not found" }, { status: 404 });
    }

    const { error } = await supabase
      .from('approval_queue')
      .update({
        status,
        resolved_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) throw error;

    if (status === 'approved') {
      const { data: job } = await supabase
        .from('job_listings')
        .select('title, company, location, url')
        .eq('id', approval.job_id)
        .single();

      if (job) {
        await supabase
          .from('applications')
          .insert({
            user_id: approval.user_id,
            company_name: job.company,
            job_title: job.title,
            job_url: job.url,
            location: job.location,
            status: 'APPLIED',
            applied_at: new Date().toISOString()
          });
      }
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Approvals POST error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}