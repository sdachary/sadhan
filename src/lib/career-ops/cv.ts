import fs from 'fs';
import path from 'path';
import type { CareerOpsConfig, CVGenerationOptions } from './types';

const CAREEROPS_DIR = path.join(process.cwd(), 'career-ops');

export async function generateCV(
  config: CareerOpsConfig,
  options: CVGenerationOptions = {}
): Promise<Buffer> {
  const templatePath = path.join(CAREEROPS_DIR, 'templates', 'cv-template.html');
  let template = fs.readFileSync(templatePath, 'utf-8');
  
  template = injectProfileData(template, config);
  template = applyOptions(template, options);
  
  return Buffer.from(template, 'utf-8');
}

function injectProfileData(template: string, config: CareerOpsConfig): string {
  const { candidate, narrative, targetRoles } = config;
  
  let result = template
    .replace(/{{name}}/g, candidate.fullName)
    .replace(/{{email}}/g, candidate.email)
    .replace(/{{phone}}/g, candidate.phone || '')
    .replace(/{{location}}/g, candidate.location)
    .replace(/{{linkedin}}/g, candidate.linkedin || '')
    .replace(/{{github}}/g, candidate.github || '')
    .replace(/{{portfolio}}/g, candidate.portfolioUrl || '')
    .replace(/{{headline}}/g, narrative?.headline || '')
    .replace(/{{summary}}/g, narrative?.exitStory || '')
    .replace(/{{targetRoles}}/g, targetRoles?.primary?.join(', ') || '');
  
  const skillsHtml = (narrative?.superpowers || [])
    .map(s => `<span class="skill">${s}</span>`)
    .join('\n');
  result = result.replace(/{{skills}}/g, skillsHtml);
  
  const proofPointsHtml = (narrative?.proofPoints || [])
    .map(p => `<li><strong>${p.name}</strong>: ${p.heroMetric}</li>`)
    .join('\n');
  result = result.replace(/{{proofPoints}}/g, proofPointsHtml);
  
  return result;
}

function applyOptions(template: string, options: CVGenerationOptions): string {
  let result = template;
  
  if (options.colorScheme) {
    result = result.replace(/{{colorScheme}}/g, options.colorScheme);
  }
  
  if (options.includePhoto === false) {
    result = result.replace(/{{photo}}/g, '');
  }
  
  return result;
}

export function getAvailableTemplates(): string[] {
  const templatesDir = path.join(CAREEROPS_DIR, 'templates');
  return fs.readdirSync(templatesDir)
    .filter(f => f.endsWith('.html'))
    .map(f => f.replace('.html', ''));
}