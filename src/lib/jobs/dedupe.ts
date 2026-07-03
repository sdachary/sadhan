import { SupabaseClient } from '@supabase/supabase-js';
import { ApplicationRow, ApplicationStatus } from '../types/types';

export interface JobInput {
  url?: string;
  title: string;
  company: string;
}

export interface UnifiedJob {
  id: string;
  source: string;
  source_id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  posted_at: string;
  salary_range?: string;
  remote?: boolean;
}

export function generateStringHash(str: string): string {
  const normalized = str.toLowerCase().trim();
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

export function generateJobHash(job: JobInput): string {
  const urlPart = job.url ? job.url : '';
  const str = `${urlPart}|${job.title}|${job.company}`;
  return generateStringHash(str);
}

export async function checkDuplicate(
  supabase: SupabaseClient<any, any, any>,
  jobHash: string
): Promise<{ exists: boolean; existingId?: string }> {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select('id')
      .eq('job_hash', jobHash)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error checking duplicate:', error);
      return { exists: false };
    }

    if (data) {
      return { exists: true, existingId: data.id };
    }

    return { exists: false };
  } catch (error) {
    console.error('Database error in checkDuplicate:', error);
    return { exists: false };
  }
}

export async function saveJob(
  supabase: SupabaseClient<any, any, any>,
  job: UnifiedJob,
  userId: string
): Promise<string> {
  try {
    const jobHash = generateJobHash({
      url: job.url,
      title: job.title,
      company: job.company,
    });

    const applicationData: Omit<ApplicationRow, 'id' | 'updated_at'> = {
      user_id: userId,
      company_name: job.company,
      job_title: job.title,
      job_url: job.url,
      status: ApplicationStatus.FOUND,
      match_score: null,
      cover_letter: null,
      notes: null,
      location: job.location,
      salary_range: job.salary_range || null,
      job_hash: jobHash,
      source: job.source,
      applied_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('applications')
      .insert(applicationData)
      .select('id')
      .single();

    if (error) {
      console.error('Error saving job:', error);
      throw error;
    }

    return data.id;
  } catch (error) {
    console.error('Database error in saveJob:', error);
    throw error;
  }
}

export async function processJobBatch(
  supabase: SupabaseClient<any, any, any>,
  jobs: UnifiedJob[],
  userId: string
): Promise<{ saved: number; skipped: number }> {
  let saved = 0;
  let skipped = 0;

  for (const job of jobs) {
    const jobHash = generateJobHash({
      url: job.url,
      title: job.title,
      company: job.company,
    });

    const duplicate = await checkDuplicate(supabase, jobHash);

    if (duplicate.exists) {
      skipped++;
      continue;
    }

    try {
      await saveJob(supabase, job, userId);
      saved++;
    } catch (error) {
      console.error('Error processing job:', job.title, error);
      skipped++;
    }
  }

  return { saved, skipped };
}
