import { NextResponse } from 'next/server';
import { createLearningPlan } from '@/lib/career-ops/learning-plan';
import { getAuthUser } from '@/lib/auth/auth';

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { gapRequirements, missingSkills, experienceLevel, preferredRoles } = body;

    if (!gapRequirements || !Array.isArray(gapRequirements)) {
      return NextResponse.json(
        { error: 'gapRequirements (array) is required' },
        { status: 400 }
      );
    }

    const plan = createLearningPlan(
      gapRequirements,
      missingSkills || [],
      { experienceLevel, preferredRoles }
    );

    return NextResponse.json({ success: true, data: plan });
  } catch (error) {
    console.error('Gap analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to generate learning plan' },
      { status: 500 }
    );
  }
}
