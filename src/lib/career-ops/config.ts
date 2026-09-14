import type { CareerOpsConfig } from './types';

const configStore = new Map<string, string>();
const CONFIG_PREFIX = 'career_ops_config_';

function getStore(): { get(key: string): string | null; put(key: string, value: string): void } {
  const CAREEROPS_KV = (globalThis as { CAREEROPS?: { get(key: string): string | null; put(key: string, value: string): void } }).CAREEROPS;
  if (CAREEROPS_KV && typeof CAREEROPS_KV.get === 'function') {
    return CAREEROPS_KV;
  }
  return {
    get(key: string) { return configStore.get(key) || null; },
    put(key: string, value: string) { configStore.set(key, value); },
  };
}

export function getCareerOpsConfig(userId: string): CareerOpsConfig | null {
  try {
    const cached = (global as { __careerOpsConfig?: CareerOpsConfig }).__careerOpsConfig;
    if (cached) return cached;

    const store = getStore();
    const key = `${CONFIG_PREFIX}${userId || 'default'}`;
    const configStr = store.get(key);

    if (!configStr) {
      return getDefaultConfig();
    }

    const config = JSON.parse(configStr);
    (global as { __careerOpsConfig?: CareerOpsConfig }).__careerOpsConfig = config;
    return config;
  } catch (error) {
    console.error('Failed to load career-ops config:', error);
    return getDefaultConfig();
  }
}

function getDefaultConfig(): CareerOpsConfig {
  return {
    candidate: {
      fullName: 'S Deepak Achary',
      email: 'deepakachary246@gmail.com',
      phone: '+91-7039773570',
      location: 'Hyderabad, Telangana, India',
      linkedin: 'linkedin.com/in/sdeepakachary',
    },
    targetRoles: {
      primary: ['Data Analyst', 'Data Engineer', 'Analytics Engineer', 'BI Engineer'],
      archetypes: [
        { name: 'Data Analyst', level: 'Mid-Senior', fit: 'primary' as const },
        { name: 'Data Engineer', level: 'Mid', fit: 'secondary' as const },
        { name: 'Analytics Engineer', level: 'Mid', fit: 'secondary' as const },
      ],
    },
    narrative: {
      headline: 'Data Analyst with 6 years across fintech, enterprise, and SaaS',
      exitStory: 'Built data pipelines and dashboards for Lloyds Banking Group and multiple Indian enterprises. Strong Python/SQL/Power BI stack with GCP exposure. Looking for product companies where data drives decisions.',
      superpowers: [
        'Python', 'SQL', 'Power BI', 'ETL pipelines', 'data visualization',
        'dashboard design', 'GCP', 'cross-functional communication',
      ],
      proofPoints: [
        { name: 'Sales Insight Analysis', heroMetric: 'Replaced manual reporting with automated dashboards for Lifco Supermarket' },
        { name: 'SIPS Investment Prediction', heroMetric: 'Built portfolio analysis algorithm for Griha Financial Services' },
      ],
    },
    compensation: {
      targetRange: '₹12L-20L',
      currency: 'INR',
      minimum: '₹10L',
      locationFlexibility: 'Remote from Odisha preferred, Hyderabad hybrid acceptable',
    },
    location: {
      country: 'India',
      city: 'Hyderabad (prefer remote from Odisha)',
      timezone: 'IST',
      visaStatus: 'No sponsorship needed',
    },
  };
}

export async function setCareerOpsConfig(userId: string, config: CareerOpsConfig): Promise<void> {
  const store = getStore();
  const key = `${CONFIG_PREFIX}${userId || 'default'}`;
  store.put(key, JSON.stringify(config));
  (global as { __careerOpsConfig?: CareerOpsConfig }).__careerOpsConfig = config;
}

export function getPortalsConfig(): any {
  return null;
}