import { searchRemotive } from './remotive';
import { searchGovernment } from './government';
import { searchAdzuna } from './adzuna';
import { searchGoogleJobs } from './serpapi';

interface UnifiedJob {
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
}

interface SearchParams {
  keywords: string;
  location?: string;
  sources?: string[];
  remote_only?: boolean;
}

const JOB_SOURCES = ['adzuna', 'remotive', 'government', 'serpapi'] as const;
const DEFAULT_TIMEOUT = 8000;

function generateJobHash(job: UnifiedJob): string {
  const str = `${job.title.toLowerCase()}|${job.company.toLowerCase()}|${job.location.toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

function normalizeDate(dateStr: string): number {
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? Date.now() : date.getTime();
}

function scoreJob(job: UnifiedJob, keywords: string): number {
  let score = 0;
  const kw = keywords.toLowerCase();
  
  if (job.title.toLowerCase().includes(kw)) score += 10;
  if (job.company.toLowerCase().includes(kw)) score += 5;
  if (job.description.toLowerCase().includes(kw)) score += 2;
  if (job.remote) score += 1;
  
  const daysSincePosted = (Date.now() - normalizeDate(job.posted_at)) / (1000 * 60 * 60 * 24);
  if (daysSincePosted < 1) score += 5;
  else if (daysSincePosted < 7) score += 3;
  else if (daysSincePosted < 30) score += 1;
  
  return score;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  const timeoutId = setTimeout(() => {}, 0);
  let cleared = false;
  
  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => { if (!cleared) resolve(null); }, ms);
  });
  
  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timeoutId);
    cleared = true;
    return result;
  } catch {
    clearTimeout(timeoutId);
    cleared = true;
    return null;
  }
}

async function searchRemotiveJobs(params: SearchParams): Promise<UnifiedJob[]> {
  try {
    const jobs = await withTimeout(
      searchRemotive({ keyword: params.keywords }),
      DEFAULT_TIMEOUT
    );
    
    if (!jobs) return [];
    
    return jobs.map((job: any) => ({
      id: `remotive-${job.id}`,
      source: 'remotive',
      source_id: String(job.id),
      title: job.title,
      company: job.company_name,
      location: job.location || 'Remote',
      description: job.description,
      url: job.url,
      posted_at: job.posted_at,
      salary_range: job.salary,
      remote: job.remote,
    }));
  } catch (error) {
    console.error('Remotive search error:', error);
    return [];
  }
}

async function searchAdzunaJobs(params: SearchParams): Promise<UnifiedJob[]> {
  try {
    const jobs = await withTimeout(
      searchAdzuna({ keywords: params.keywords, location: params.location }),
      DEFAULT_TIMEOUT
    );
    
    if (!jobs) return [];
    
    return jobs.map((job) => ({
      id: `adzuna-${job.id}`,
      source: 'adzuna',
      source_id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      url: job.url,
      posted_at: job.posted_at,
      salary_range: job.salary_min && job.salary_max
        ? `₹${job.salary_min.toLocaleString('en-IN')} - ₹${job.salary_max.toLocaleString('en-IN')}`
        : undefined,
    }));
  } catch (error) {
    console.error('Adzuna search error:', error);
    return [];
  }
}

async function searchSerpapiJobs(params: SearchParams): Promise<UnifiedJob[]> {
  try {
    const query = [params.keywords, params.location].filter(Boolean).join(" ");
    const jobs = await withTimeout(searchGoogleJobs(query), DEFAULT_TIMEOUT);
    if (!jobs) return [];
    return jobs.map((job) => ({
      id: `serp-${job.id}`,
      source: "serpapi",
      source_id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      url: job.url,
      posted_at: job.posted_at,
      salary_range: job.salary_range,
    }));
  } catch (error) {
    console.error("SerpAPI search error:", error);
    return [];
  }
}

async function searchGovernmentJobs(): Promise<UnifiedJob[]> {
  try {
    const jobs = await withTimeout(searchGovernment(), DEFAULT_TIMEOUT);
    if (!jobs) return [];

    return jobs.map((job) => ({
      id: `govt-${job.id}`,
      source: 'government',
      source_id: job.id,
      title: job.title,
      company: job.organization,
      location: job.location,
      description: job.description,
      url: job.url,
      posted_at: job.posted_at,
      salary_range: job.salary_range,
    }));
  } catch (error) {
    console.error('Government search error:', error);
    return [];
  }
}

export async function searchJobs(params: SearchParams): Promise<UnifiedJob[]> {
  const { keywords, location, sources = ['all'], remote_only } = params;
  
  const activeSources = sources.includes('all')
    ? [...JOB_SOURCES]
    : sources.filter((s): s is typeof JOB_SOURCES[number] => 
        JOB_SOURCES.includes(s as typeof JOB_SOURCES[number])
      );
  
  const searchPromises: Promise<UnifiedJob[]>[] = [];
  
  if (activeSources.includes('remotive')) {
    searchPromises.push(searchRemotiveJobs({ keywords, location, sources, remote_only }));
  }
  
  if (activeSources.includes('adzuna')) {
    searchPromises.push(searchAdzunaJobs({ keywords, location, sources, remote_only }));
  }

  if (activeSources.includes('government')) {
    searchPromises.push(searchGovernmentJobs());
  }

  if (activeSources.includes('serpapi')) {
    searchPromises.push(searchSerpapiJobs({ keywords, location, sources, remote_only }));
  }
  
  const results = await Promise.allSettled(searchPromises);
  
  let allJobs: UnifiedJob[] = [];
  
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      allJobs = allJobs.concat(result.value);
    }
  }
  
  if (remote_only) {
    allJobs = allJobs.filter(job => job.remote);
  }
  
  const seen = new Map<string, UnifiedJob>();
  const deduped: UnifiedJob[] = [];
  
  for (const job of allJobs) {
    const hash = generateJobHash(job);
    if (!seen.has(hash)) {
      seen.set(hash, job);
      deduped.push(job);
    }
  }
  
  deduped.sort((a, b) => scoreJob(b, keywords) - scoreJob(a, keywords));
  
  return deduped;
}
