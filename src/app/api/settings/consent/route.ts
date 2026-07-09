import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { CONSENT_FEATURES } from '@/lib/dpdp/consent';
export const runtime = "edge";

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('consent_records')
      .select('*')
      .eq('user_id', user.id)
      .order('granted_at', { ascending: false });

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return NextResponse.json({ success: true, consents: data || [] });
  } catch (error: any) {
    console.error('[Consent] GET error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch consents' },
      { status: 500 }
    );
  }
}

const VALID_FEATURES: string[] = CONSENT_FEATURES.map(f => f.id);

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { feature, granted }: { feature: string; granted: boolean } = body;

    if (!feature || typeof granted !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Feature and granted (boolean) are required' },
        { status: 400 }
      );
    }

    if (!VALID_FEATURES.includes(feature)) {
      return NextResponse.json(
        { success: false, error: `Invalid feature. Must be one of: ${VALID_FEATURES.join(', ')}` },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Supabase not initialized' }, { status: 500 });
    }

    const { error } = await supabase
      .from('consent_records')
      .insert({
        user_id: user.id,
        feature,
        granted,
        granted_at: new Date().toISOString(),
      });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: granted
        ? `Consent granted for ${feature}`
        : `Consent withdrawn for ${feature}`,
    });
  } catch (error: any) {
    console.error('[Consent] POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save consent' },
      { status: 500 }
    );
  }
}
