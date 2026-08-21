export interface GovernmentJob {
  id: string;
  title: string;
  organization: string;
  location: string;
  description: string;
  url: string;
  posted_at: string;
  last_date?: string;
  salary_range?: string;
  vacancy?: number;
  qualification?: string;
}

export function parseNCSResponse(data: any): GovernmentJob[] {
  return (data.JobDetails || []).map((j: any) => ({
    id: `ncs-${j.JobTitle || j.PostName}`.toLowerCase().replace(/\s+/g, '-'),
    title: j.JobTitle || j.PostName || '',
    organization: j.OrganizationName || 'Government',
    location: j.City || j.State || 'All India',
    description: `${j.QualificationName || ''}${j.Vacancy ? ` - ${j.Vacancy} vacancies` : ''}`,
    url: j.ApplicationLink || j.ApplyURL || '',
    posted_at: j.PostedDate || '',
    last_date: j.LastDate || undefined,
    qualification: j.QualificationName || undefined,
    vacancy: parseInt(j.Vacancy) || undefined,
  }));
}

export function parseRSSItem(itemText: string, org: string): GovernmentJob | null {
  const get = (tag: string) => {
    const m = itemText.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
    return m ? m[1].trim() : '';
  };
  const title = get('title');
  if (!title) return null;
  const pubDate = get('pubDate');
  return {
    id: `rss-${org}-${title}`.toLowerCase().replace(/\s+/g, '-').slice(0, 80),
    title,
    organization: org,
    location: 'All India',
    description: `${org} notification`,
    url: get('link'),
    posted_at: pubDate ? new Date(pubDate).toISOString() : '',
  };
}

interface GovSource {
  id: string;
  name: string;
  url: string;
  fetch: (url: string) => Promise<GovernmentJob[]>;
}

async function fetchNCS(): Promise<GovernmentJob[]> {
  try {
    const res = await fetch('https://www.ncs.gov.in/NCS/JobSearch/NCSJobSearchJobSeeker', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Sadhan/1.0 (job aggregator)',
      },
      body: JSON.stringify({
        SectorId: '0',
        QualificationId: '0',
        StateId: '0',
        Keyword: '',
        PageIndex: 1,
        PageSize: 50,
      }),
    });
    if (!res.ok) throw new Error(`NCS HTTP ${res.status}`);
    const data = await res.json();
    return parseNCSResponse(data);
  } catch (err) {
    console.warn('[NCS] Fetch failed:', err);
    return [];
  }
}

async function fetchRSS(sourceUrl: string, org: string): Promise<GovernmentJob[]> {
  try {
    const res = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'Sadhan/1.0 (job aggregator)' },
    });
    if (!res.ok) throw new Error(`RSS HTTP ${res.status}`);
    const text = await res.text();
    const items = [...text.matchAll(/<item>([\s\S]*?)<\/item>/gi)];

    return items.map(match => parseRSSItem(match[1], org)).filter((j): j is GovernmentJob => j !== null);
  } catch (err) {
    console.warn(`[${org}] RSS fetch failed:`, err);
    return [];
  }
}

const SOURCES: GovSource[] = [
  {
    id: 'ncs',
    name: 'National Career Service',
    url: 'https://www.ncs.gov.in',
    fetch: fetchNCS,
  },
  {
    id: 'upsc',
    name: 'UPSC',
    url: 'https://upsc.gov.in/rss/whats-new-notification.xml',
    fetch: (url) => fetchRSS(url, 'UPSC'),
  },
  {
    id: 'ssc',
    name: 'SSC',
    url: 'https://www.ssc.gov.in',
    fetch: (url) => fetchRSS(url, 'SSC'),
  },
];

export async function searchGovernment(): Promise<GovernmentJob[]> {
  const results: GovernmentJob[] = [];

  for (const source of SOURCES) {
    try {
      const jobs = await source.fetch(source.url);
      results.push(...jobs);
    } catch (err) {
      console.warn(`[${source.id}] Error:`, err);
    }
  }

  return results;
}
