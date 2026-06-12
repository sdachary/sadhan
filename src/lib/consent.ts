export const CONSENT_FEATURES = [
  { id: 'ai_processing', label: 'AI Processing', description: 'Allow AI to analyze your profile, resume, and job preferences for job matching and document generation' },
  { id: 'profile_enrichment', label: 'Profile Enrichment', description: 'Allow fetching data from GitHub and other third-party services to enrich your profile' },
  { id: 'email_updates', label: 'Email Updates', description: 'Receive job alerts, application updates, and product announcements via email' },
  { id: 'analytics', label: 'Usage Analytics', description: 'Help us improve with anonymous usage data and feature interaction tracking' },
] as const;

export type ConsentFeature = (typeof CONSENT_FEATURES)[number]['id'];

export interface ConsentRecord {
  id: string;
  user_id: string;
  feature: ConsentFeature;
  granted: boolean;
  granted_at: string;
  revoked_at: string | null;
}

export async function fetchConsents(): Promise<ConsentRecord[]> {
  const res = await fetch('/api/settings/consent');
  if (!res.ok) return [];
  const json = await res.json();
  return json.success ? json.consents : [];
}

export async function setConsent(feature: ConsentFeature, granted: boolean): Promise<boolean> {
  const res = await fetch('/api/settings/consent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ feature, granted }),
  });
  const json = await res.json();
  return json.success;
}

export function getConsentStatus(consents: ConsentRecord[], feature: ConsentFeature): boolean | null {
  const record = consents
    .filter(c => c.feature === feature && c.granted_at)
    .sort((a, b) => new Date(b.granted_at).getTime() - new Date(a.granted_at).getTime())[0];
  if (!record) return null;
  return record.granted && !record.revoked_at;
}
