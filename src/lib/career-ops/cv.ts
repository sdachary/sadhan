import type { CareerOpsConfig, CVGenerationOptions } from './types';

export async function generateCV(
  config: CareerOpsConfig,
  options: CVGenerationOptions = {}
): Promise<Buffer> {
  const template = getCvTemplate(config, options);
  return Buffer.from(template, 'utf-8');
}

function getCvTemplate(config: CareerOpsConfig, options: CVGenerationOptions): string {
  const { candidate, narrative, targetRoles } = config;
  const colorScheme = options.colorScheme || 'black';
  
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>CV - ${candidate?.fullName || 'Resume'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Georgia, serif; color: ${colorScheme}; line-height: 1.6; padding: 40px; max-width: 800px; margin: 0 auto; }
    h1 { font-size: 28px; margin-bottom: 8px; }
    h2 { font-size: 18px; border-bottom: 2px solid ${colorScheme}; padding-bottom: 8px; margin: 24px 0 16px; }
    .contact { font-size: 14px; color: #666; margin-bottom: 24px; }
    .skills { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill { background: #f0f0f0; padding: 4px 12px; font-size: 12px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <h1>${candidate?.fullName || 'Your Name'}</h1>
  <div class="contact">
    ${candidate?.email || 'email@example.com'}
    ${candidate?.phone ? ` | ${candidate.phone}` : ''}
    ${candidate?.location ? ` | ${candidate.location}` : ''}
  </div>
  
  <h2>Professional Summary</h2>
  <p>${narrative?.exitStory || narrative?.headline || 'Summary not available'}</p>
  
  <h2>Target Roles</h2>
  <p>${targetRoles?.primary?.join(', ') || 'Not specified'}</p>
  
  <h2>Skills</h2>
  <div class="skills">
    ${(narrative?.superpowers || []).map(s => `<span class="skill">${s}</span>`).join('\n')}
  </div>
  
  <h2>Experience</h2>
  <p>Experience section - configure in career-ops settings</p>
</body>
</html>`;
}

export function getAvailableTemplates(): string[] {
  return ['default'];
}