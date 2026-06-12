import type { CareerOpsConfig } from './types';

const configStore = new Map<string, string>();
const CONFIG_PREFIX = 'career_ops_config_';

function getStore(): { get(key: string): string | null; put(key: string, value: string): void } {
  const CAREEROPS_KV = (globalThis as any).CAREEROPS;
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
    const cached = (global as any).__careerOpsConfig;
    if (cached) return cached;

    const store = getStore();
    const key = `${CONFIG_PREFIX}${userId || 'default'}`;
    const configStr = store.get(key);

    if (!configStr) {
      return getDefaultConfig();
    }

    const config = JSON.parse(configStr);
    (global as any).__careerOpsConfig = config;
    return config;
  } catch (error) {
    console.error('Failed to load career-ops config:', error);
    return getDefaultConfig();
  }
}

function getDefaultConfig(): CareerOpsConfig {
  return {
    candidate: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
    },
    targetRoles: {
      primary: [],
      archetypes: [],
    },
    narrative: {
      headline: '',
      exitStory: '',
      superpowers: [],
      proofPoints: [],
    },
    compensation: {
      targetRange: '',
      currency: 'USD',
      minimum: '',
      locationFlexibility: '',
    },
    location: {
      country: '',
      city: '',
      timezone: '',
      visaStatus: '',
    },
  };
}

export async function setCareerOpsConfig(userId: string, config: CareerOpsConfig): Promise<void> {
  const store = getStore();
  const key = `${CONFIG_PREFIX}${userId || 'default'}`;
  store.put(key, JSON.stringify(config));
  (global as any).__careerOpsConfig = config;
}

export function getPortalsConfig(): any {
  return null;
}