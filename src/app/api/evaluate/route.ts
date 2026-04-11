import { NextRequest, NextResponse } from 'next/server';
import { evaluateJob } from '@/lib/career-ops/evaluate';
import { getCareerOpsConfig } from '@/lib/career-ops/config';
import { getSupabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobUrl, jobDescription, userId } = body;

    if (!jobDescription) {
      return NextResponse.json(
        { error: 'jobDescription is required' },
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

    if (!config) {
      return NextResponse.json(
        { error: 'No career config found. Please set up your profile first.' },
        { status: 400 }
      );
    }

    const result = await evaluateJob(jobUrl || '', jobDescription, config);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Evaluate API error:', error);
    return NextResponse.json(
      { error: 'Failed to evaluate job', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}