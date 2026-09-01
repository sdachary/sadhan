import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { keywords, portals } = body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json(
        { error: 'keywords array is required' },
        { status: 400 }
      );
    }

    const { getCareerOpsConfig } = await import('@/lib/career-ops/config');
    const config = getCareerOpsConfig(user.id);
    const portalsConfig = getDefaultPortals();

    const { scanPortals } = await import('@/lib/career-ops/scan');
    const portalsToScan = portals && portals.length > 0 ? portals : portalsConfig;

    const result = await scanPortals(portalsToScan, keywords);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Scan API error:', error);
    return NextResponse.json(
      { error: 'Failed to scan portals', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

function getDefaultPortals() {
  return [
    { name: 'linkedin', searchUrl: 'https://www.linkedin.com/jobs/search/?keywords={query}', selectors: { title: '.job-card-list__title', company: '.job-card-container__company-name', url: '.job-card-list__title a' } },
    { name: 'indeed', searchUrl: 'https://www.indeed.com/jobs?q={query}', selectors: { title: '.jobTitle', company: '.companyName', url: '.jobTitle a' } },
  ];
}

export async function GET() {
  const portals = getDefaultPortals();
  return NextResponse.json({
    portals,
    message: 'Use POST to scan with keywords'
  });
}