import type { CareerOpsConfig } from './types';

export function getCareerOpsConfig(userId: string): CareerOpsConfig | null {
  try {
    const cached = (global as any).__careerOpsConfig;
    if (cached) return cached;
    
    const CAREEROPS_KV = (globalThis as any).CAREEROPS || (process.env as any).CAREEROPS;
    
    if (!CAREEROPS_KV) {
      console.warn('CAREEROPS KV not bound');
      return getDefaultConfig();
    }
    
    const key = `career_ops_config_${userId || 'default'}`;
    const configStr = CAREEROPS_KV.get(key);
    
    if (!configStr) {
      return getDefaultConfig();
    }
    
    const config = JSON.parse(configStr);
    (global as any).__careerOpsConfig = config;
    return config;
  } catch (error) {
    console.error('Failed to load career-ops config from KV:', error);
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
  const CAREEROPS_KV = (globalThis as any).CAREEROPS || (process.env as any).CAREEROPS;
  
  if (!CAREEROPS_KV) {
    throw new Error('CAREEROPS KV not bound');
  }
  
  const key = `career_ops_config_${userId || 'default'}`;
  await CAREEROPS_KV.put(key, JSON.stringify(config));
  (global as any).__careerOpsConfig = config;
}

export function getPortalsConfig(): any {
  return null;
}