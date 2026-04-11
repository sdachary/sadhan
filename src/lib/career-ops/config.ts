import fs from 'fs';
import path from 'path';
import type { CareerOpsConfig } from './types';

const CAREEROPS_DIR = path.join(process.cwd(), 'career-ops');

export function getCareerOpsConfig(userId: string): CareerOpsConfig | null {
  const profilePath = path.join(CAREEROPS_DIR, 'config', 'profile.yml');
  
  if (!fs.existsSync(profilePath)) {
    return null;
  }
  
  const yaml = fs.readFileSync(profilePath, 'utf-8');
  return parseYAML(yaml);
}

function parseYAML(yaml: string): CareerOpsConfig {
  const config: any = {};
  
  const lines = yaml.split('\n');
  let currentSection: string | null = null;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    if (trimmed.endsWith(':') && !trimmed.includes(' ')) {
      currentSection = trimmed.slice(0, -1);
      config[currentSection] = {};
      continue;
    }
    
    if (currentSection && trimmed.includes(':')) {
      const [key, ...valueParts] = trimmed.split(':');
      const value = valueParts.join(':').trim().replace(/^["']|["']$/g, '');
      
      if (key.trim() && value) {
        (config[currentSection] as any)[key.trim()] = value;
      }
    }
  }
  
  return config as CareerOpsConfig;
}

export function getPortalsConfig(): any {
  const portalsPath = path.join(CAREEROPS_DIR, 'portals.yml');
  
  if (!fs.existsSync(portalsPath)) {
    return null;
  }
  
  const yaml = fs.readFileSync(portalsPath, 'utf-8');
  return parseYAML(yaml);
}