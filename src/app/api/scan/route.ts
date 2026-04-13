import { NextRequest, NextResponse } from 'next/server';
import { scanPortals, getDefaultPortals } from '@/lib/career-ops/scan';
import { getCareerOpsConfig } from '@/lib/career-ops/config';
import { getSupabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keywords, portals, userId } = body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json(
        { error: 'keywords array is required' },
        { status: 400 }
      );
    }

    let config = null;
    const supabase = getSupabase();

    if (supabase && userId) {
      const { data: profile } = await supabase
        .from('career_profiles')
        .select('config')
        .eq('user_id', userId)
        .single();

      if (profile?.config) {
        config = profile.config;
      }
    }

    if (!config) {
      config = getCareerOpsConfig(userId || 'default');
    }

    const portalsToScan = portals && portals.length > 0 ? portals : getDefaultPortals();

    const result = await scanPortals(portalsToScan, keywords);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Scan API error:', error);
    return NextResponse.json(
      { error: 'Failed to scan portals', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    portals: getDefaultPortals(),
    message: 'Use POST to scan with keywords'
  });
}