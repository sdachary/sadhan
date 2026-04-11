import { NextRequest, NextResponse } from 'next/server';
import { generateCV } from '@/lib/career-ops/cv';
import { getCareerOpsConfig } from '@/lib/career-ops/config';
import { getSupabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { options, userId } = body;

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

    if (!config) {
      return NextResponse.json(
        { error: 'No career config found. Please set up your profile first.' },
        { status: 400 }
      );
    }

    const cvBuffer = await generateCV(config, options || {});
    const cvString = cvBuffer.toString('utf-8');

    return new NextResponse(cvString, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': 'attachment; filename="cv.html"',
      },
    });
  } catch (error) {
    console.error('CV Generate API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate CV', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}