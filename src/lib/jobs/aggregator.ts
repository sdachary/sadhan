import { searchJobs } from './index';

export interface SearchParams {
  keywords: string;
  location?: string;
  portals?: string[];
  remote_only?: boolean;
}

export interface PortalConfig {
  name: string;
  enabled: boolean;
  baseUrl: string;
  searchEndpoint: string;
}

export const PORTAL_CONFIGS: Record<string, PortalConfig> = {
  linkedin: {
    name: 'LinkedIn',
    enabled: true,
    baseUrl: 'https://api.linkedin.com',
    searchEndpoint: '/v2/jobs'
  },
  indeed: {
    name: 'Indeed',
    enabled: true,
    baseUrl: 'https://api.indeed.com',
    searchEndpoint: '/ads/apisearch'
  },
  naukri: {
    name: 'Naukri',
    enabled: true,
    baseUrl: 'https://api.naukri.com',
    searchEndpoint: '/jobsearch/suggestions'
  },
  glassdoor: {
    name: 'Glassdoor',
    enabled: true,
    baseUrl: 'https://api.glassdoor.com',
    searchEndpoint: '/api/jobs'
  },
  foundit: {
    name: 'Foundit',
    enabled: true,
    baseUrl: 'https://api.foundit.in',
    searchEndpoint: '/search'
  }
};

export interface ParsedJob {
  id: string;
  source: string;
  source_id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  posted_at: string;
  salary_range?: string;
  remote?: boolean;
  match_score?: number;
}

export async function searchAllPortals(params: SearchParams): Promise<ParsedJob[]> {
  const { keywords, location, portals = ['linkedin', 'indeed', 'naukri', 'glassdoor', 'foundit'], remote_only } = params;
  
  try {
    const jobs = await searchJobs({
      keywords,
      location,
      sources: portals,
      remote_only
    });
    
    return jobs.map(job => ({
      ...job,
      source: job.source,
      source_id: job.source_id,
      match_score: calculateMatchScore(job, keywords)
    }));
  } catch (error) {
    console.error('searchAllPortals error:', error);
    return [];
  }
}

export function calculateMatchScore(job: ParsedJob, keywords: string): number {
  let score = 0;
  const kw = keywords.toLowerCase();
  const title = job.title.toLowerCase();
  const company = job.company?.toLowerCase() || '';
  const description = job.description?.toLowerCase() || '';
  const location = job.location?.toLowerCase() || '';
  
  const titleKw = kw.split(/\s+/);
  for (const word of titleKw) {
    if (word.length < 3) continue;
    if (title.includes(word)) score += 15;
    else if (company.includes(word)) score += 8;
    else if (description.includes(word)) score += 3;
  }
  
  if (job.remote) score += 10;
  
  if (job.posted_at) {
    const daysSince = (Date.now() - new Date(job.posted_at).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 1) score += 20;
    else if (daysSince < 3) score += 15;
    else if (daysSince < 7) score += 10;
    else if (daysSince < 14) score += 5;
    else if (daysSince < 30) score += 2;
  }
  
  return Math.min(score, 100);
}

export function deduplicateJobs(jobs: ParsedJob[]): ParsedJob[] {
  const seen = new Map<string, ParsedJob>();
  
  for (const job of jobs) {
    const key = `${job.title.toLowerCase()}|${job.company?.toLowerCase()}|${job.location?.toLowerCase()}`;
    const existing = seen.get(key);
    
    if (!existing) {
      seen.set(key, job);
    } else if ((job.match_score || 0) > (existing.match_score || 0)) {
      seen.set(key, job);
    }
  }
  
  return Array.from(seen.values()).sort((a, b) => 
    (b.match_score || 0) - (a.match_score || 0)
  );
}

export function parseHtmlJobListings(html: string): ParsedJob[] {
  const jobs: ParsedJob[] = [];
  
  const titleRegex = /<h2[^>]*class="[^"]*title[^"]*"[^>]*>([^<]+)<\/h2>/gi;
  const companyRegex = /<h3[^>]*class="[^"]*company[^"]*"[^>]*>([^<]+)<\/h3>/gi;
  const locationRegex = /<span[^>]*class="[^"]*location[^"]*"[^>]*>([^<]+)<\/span>/gi;
  const linkRegex = /<a[^>]*href="([^"]+)"[^>]*>/gi;
  
  let match;
  let index = 0;
  
  while ((match = titleRegex.exec(html)) !== null) {
    const job: ParsedJob = {
      id: `parsed-${index}`,
      source: 'html',
      source_id: `parsed-${index}`,
      title: match[1].trim(),
      company: '',
      location: '',
      description: '',
      url: '',
      posted_at: new Date().toISOString()
    };
    
    const companyMatch = companyRegex.exec(html);
    if (companyMatch) job.company = companyMatch[1].trim();
    
    const locationMatch = locationRegex.exec(html);
    if (locationMatch) job.location = locationMatch[1].trim();
    
    const linkMatch = linkRegex.exec(html);
    if (linkMatch) job.url = linkMatch[1].trim();
    
    jobs.push(job);
    index++;
  }
  
  return jobs;
}