import type { ScanResult, ScannedJob } from './types';

interface PortalConfig {
  name: string;
  searchUrl: string;
  selectors: {
    title: string;
    company: string;
    url: string;
    location?: string;
    salary?: string;
  };
}

export async function scanPortals(
  portals: PortalConfig[],
  keywords: string[]
): Promise<ScanResult> {
  const allJobs: ScannedJob[] = [];
  const errors: string[] = [];
  
  for (const portal of portals) {
    try {
      const jobs = await scanPortal(portal, keywords);
      allJobs.push(...jobs);
    } catch (error) {
      errors.push(`Failed to scan ${portal.name}: ${error}`);
    }
  }
  
  const seen = new Set<string>();
  const deduped = allJobs.filter(job => {
    if (seen.has(job.url)) return false;
    seen.add(job.url);
    return true;
  });
  
  return { jobs: deduped, errors };
}

async function scanPortal(
  portal: PortalConfig,
  keywords: string[]
): Promise<ScannedJob[]> {
  const query = keywords.join(' ');
  const url = portal.searchUrl.replace('{query}', encodeURIComponent(query));
  
  console.log(`Scanning ${portal.name}: ${url}`);
  
  return [];
}

export function getDefaultPortals(): PortalConfig[] {
  return [
    {
      name: 'linkedin',
      searchUrl: 'https://www.linkedin.com/jobs/search/?keywords={query}',
      selectors: {
        title: '.job-card-list__title',
        company: '.job-card-container__company-name',
        url: '.job-card-list__title a',
      },
    },
    {
      name: 'indeed',
      searchUrl: 'https://www.indeed.com/jobs?q={query}',
      selectors: {
        title: '.jobTitle',
        company: '.companyName',
        url: '.jobTitle a',
      },
    },
    {
      name: 'glassdoor',
      searchUrl: 'https://www.glassdoor.com/Job/jobs.htm?sc.keyword={query}',
      selectors: {
        title: '.jobLink',
        company: '.employerName',
        url: '.jobLink',
      },
    },
  ];
}