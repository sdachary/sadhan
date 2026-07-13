export interface SerpApiJob {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  posted_at: string;
  salary_range?: string;
}

interface SerpApiResult {
  title?: string;
  company_name?: string;
  location?: string;
  description?: string;
  link?: string;
  via?: string;
  detected_extensions?: {
    posted_at?: string;
    salary?: string;
    [key: string]: unknown;
  };
  extensions?: string[];
}

interface SerpApiResponse {
  jobs_results?: SerpApiResult[];
  error?: string;
}

export async function searchGoogleJobs(
  query: string,
  location = "India"
): Promise<SerpApiJob[]> {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    console.warn("SerpAPI: Missing SERPAPI_KEY");
    return [];
  }

  const params = new URLSearchParams({
    engine: "google_jobs",
    q: `${query} ${location}`,
    api_key: apiKey,
    hl: "en",
    gl: "in",
  });

  try {
    const res = await fetch(`https://serpapi.com/search?${params}`, {
      headers: { Accept: "application/json" },
    });

    if (res.status === 429) {
      console.warn("SerpAPI: rate limited");
      return [];
    }

    if (!res.ok) {
      console.warn(`SerpAPI: ${res.status}`);
      return [];
    }

    const data: SerpApiResponse = await res.json();
    if (data.error) {
      console.warn("SerpAPI error:", data.error);
      return [];
    }

    return (data.jobs_results || []).map((job, i) => ({
      id: `serp-${i}-${Date.now()}`,
      title: job.title || "",
      company: job.company_name || job.via || "",
      location: job.location || "India",
      description: job.description || "",
      url: job.link || "",
      posted_at: job.detected_extensions?.posted_at || "",
      salary_range: job.detected_extensions?.salary || job.extensions?.find(e => /₹|\$|lakh|k/i.test(e)),
    }));
  } catch (err) {
    console.error("SerpAPI error:", err);
    return [];
  }
}
