export interface GitHubProfile {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  location: string;
  company: string;
  blog: string;
  repos: GitHubRepo[];
  languages: { name: string; percentage: number }[];
  topLanguages: string[];
  totalStars: number;
  totalForks: number;
  totalContributions: number;
  contributionStreak: number;
}

export interface GitHubRepo {
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
  updatedAt: string;
}

export interface ProfileEnrichmentResult {
  github?: GitHubProfile | null;
  inferredSkills: string[];
  inferredRoles: string[];
  source: string[];
}

const GITHUB_API = 'https://api.github.com';

async function githubFetch(path: string, token?: string): Promise<any> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'unnati-career-platform',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${GITHUB_API}${path}`, { headers });
  if (!res.ok) {
    if (res.status === 403) throw new Error('GitHub API rate limit exceeded. Add a token or try later.');
    if (res.status === 404) throw new Error('GitHub user not found');
    throw new Error(`GitHub API error: ${res.status}`);
  }
  return res.json();
}

export async function fetchGitHubProfile(username: string, token?: string): Promise<GitHubProfile> {
  const user = await githubFetch(`/users/${username}`, token);

  const repos: GitHubRepo[] = await githubFetch(`/users/${username}/repos?per_page=50&sort=updated&type=public`, token);

  const enriched = repos.map((r: any) => ({
    name: r.name,
    description: r.description || '',
    url: r.html_url,
    stars: r.stargazers_count,
    forks: r.forks_count,
    language: r.language || '',
    topics: r.topics || [],
    updatedAt: r.updated_at,
  }));

  const languageMap = new Map<string, number>();
  let totalBytes = 0;

  for (const repo of repos) {
    if (repo.language) {
      const lang = repo.language;
      languageMap.set(lang, (languageMap.get(lang) || 0) + 1);
      totalBytes++;
    }
  }

  const languages = [...languageMap.entries()]
    .map(([name, count]) => ({ name, percentage: totalBytes > 0 ? Math.round((count / totalBytes) * 100) : 0 }))
    .sort((a, b) => b.percentage - a.percentage);

  const topLanguages = languages.slice(0, 5).map(l => l.name);
  const totalStars = enriched.reduce((sum, r) => sum + r.stars, 0);
  const totalForks = enriched.reduce((sum, r) => sum + r.forks, 0);

  const events = await githubFetch(`/users/${username}/events/public?per_page=100`, token);
  const lastYear = Date.now() - 365 * 24 * 60 * 60 * 1000;
  const recentEvents = events.filter((e: any) => new Date(e.created_at).getTime() > lastYear);
  const totalContributions = recentEvents.length;

  let contributionStreak = 0;
  const dates = Array.from(new Set(recentEvents.map((e: any) => e.created_at?.split('T')[0]))).filter(Boolean) as string[];
  dates.sort().reverse();
  for (let i = 0; i < dates.length; i++) {
    if (i === 0 || new Date(dates[i]).getTime() === new Date(dates[i - 1]).getTime() - 86400000) {
      contributionStreak++;
    } else if (i > 0) break;
  }

  return {
    username: user.login,
    name: user.name || user.login,
    bio: user.bio || '',
    avatarUrl: user.avatar_url,
    location: user.location || '',
    company: user.company || '',
    blog: user.blog || '',
    repos: enriched,
    languages,
    topLanguages,
    totalStars,
    totalForks,
    totalContributions,
    contributionStreak,
  };
}

export function inferSkillsFromGitHub(profile: GitHubProfile): string[] {
  const skills = new Set<string>();

  for (const lang of profile.topLanguages) {
    skills.add(lang);
  }

  const topicSkillMap: Record<string, string[]> = {
    machine: ['Machine Learning', 'Data Science'],
    deep: ['Deep Learning'],
    nlp: ['NLP', 'LLM'],
    'data': ['Data Engineering', 'Data Analysis'],
    frontend: ['Frontend Development', 'React'],
    backend: ['Backend Development', 'API Design'],
    devops: ['DevOps', 'CI/CD', 'Docker', 'Kubernetes'],
    cloud: ['Cloud Computing', 'AWS', 'GCP', 'Azure'],
    mobile: ['Mobile Development'],
    blockchain: ['Blockchain', 'Web3'],
    security: ['Cybersecurity'],
    testing: ['Software Testing', 'QA'],
    database: ['Database Design', 'PostgreSQL', 'MongoDB'],
  };

  for (const repo of profile.repos) {
    for (const topic of repo.topics) {
      const lower = topic.toLowerCase();
      for (const [key, related] of Object.entries(topicSkillMap)) {
        if (lower.includes(key)) {
          for (const skill of related) skills.add(skill);
        }
      }
    }

    const langRelated: Record<string, string[]> = {
      Python: ['Python', 'Data Science', 'Backend Development'],
      JavaScript: ['JavaScript', 'Frontend Development', 'Node.js'],
      TypeScript: ['TypeScript', 'Frontend Development'],
      Java: ['Java', 'Backend Development'],
      Rust: ['Rust', 'Systems Programming'],
      Go: ['Go', 'Backend Development', 'Cloud'],
      'C++': ['C++', 'Systems Programming'],
      Ruby: ['Ruby', 'Backend Development'],
    };

    if (repo.language && langRelated[repo.language]) {
      for (const skill of langRelated[repo.language]) skills.add(skill);
    }
  }

  return [...skills].sort();
}

export function inferRolesFromSkills(skills: string[]): string[] {
  const rolePatterns: [RegExp, string][] = [
    [/Machine Learning|Deep Learning|NLP|LLM|Data Science/, 'AI/ML Engineer'],
    [/Data Engineering|Data Analysis|Data Pipeline/, 'Data Engineer'],
    [/Frontend.*Development|React|Vue|Angular|CSS/, 'Frontend Engineer'],
    [/Backend.*Development|API|Node\.js|Python|Go|Java/, 'Backend Engineer'],
    [/Full.?Stack/, 'Full Stack Engineer'],
    [/DevOps|Docker|Kubernetes|CI\/CD|Cloud/, 'DevOps Engineer'],
    [/Mobile.*Development|Swift|Kotlin|React Native/, 'Mobile Engineer'],
    [/Cybersecurity|Security/, 'Security Engineer'],
    [/Blockchain|Web3/, 'Blockchain Engineer'],
    [/Database|PostgreSQL|MongoDB/, 'Database Engineer'],
    [/Rust|Systems Programming/, 'Systems Engineer'],
    [/Software Testing|QA/, 'QA Engineer'],
  ];

  const matched = new Set<string>();
  for (const [pattern, role] of rolePatterns) {
    for (const skill of skills) {
      if (pattern.test(skill)) {
        matched.add(role);
        break;
      }
    }
  }

  return [...matched];
}

const COMMON_SKILL_KEYWORDS = [
  'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin',
  'React', 'Vue', 'Angular', 'Next.js', 'Node.js', 'Express', 'Django', 'Flask', 'Spring',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Terraform', 'Ansible',
  'PostgreSQL', 'MongoDB', 'Redis', 'MySQL', 'GraphQL', 'REST', 'gRPC',
  'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Data Science',
  'CI/CD', 'Git', 'Linux', 'Agile', 'Scrum', 'Microservices',
  'HTML', 'CSS', 'Tailwind', 'Sass', 'Webpack', 'Vite',
];

export function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  for (const skill of COMMON_SKILL_KEYWORDS) {
    if (lower.includes(skill.toLowerCase())) {
      found.add(skill);
    }
  }

  return [...found].sort();
}

export async function enrichProfile(
  username: string,
  token?: string,
  portfolioText?: string
): Promise<ProfileEnrichmentResult> {
  const github = await fetchGitHubProfile(username, token);
  const gitHubSkills = inferSkillsFromGitHub(github);
  const portfolioSkills = portfolioText ? extractSkillsFromText(portfolioText) : [];

  const combined = new Set([...gitHubSkills, ...portfolioSkills]);

  const sources: string[] = ['github'];
  if (portfolioText) sources.push('portfolio');

  const inferredSkills = [...combined].sort();
  const inferredRoles = inferRolesFromSkills(inferredSkills);

  return {
    github,
    inferredSkills,
    inferredRoles,
    source: sources,
  };
}
