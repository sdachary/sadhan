import { SupabaseClient } from '@supabase/supabase-js';
import { ApplicationStatus } from '../types/types';

export interface DashboardStats {
  totalApplications: number;
  jobsFoundToday: number;
  pendingReview: number;
  interviewsScheduled: number;
  offersReceived: number;
  activeDays: number;
}

export async function getDashboardStats(
  supabase: SupabaseClient<any, any, any>,
  userId: string
): Promise<DashboardStats> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString();

  const [appsResult, todayJobsResult, pendingResult, interviewResult, offerResult, profileResult] =
    await Promise.all([
      supabase
        .from('applications')
        .select('id, status', { count: 'exact', head: true })
        .eq('user_id', userId),

      supabase
        .from('applications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', ApplicationStatus.FOUND)
        .gte('applied_at', todayStr),

      supabase
        .from('applications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', ApplicationStatus.FOUND),

      supabase
        .from('applications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', ApplicationStatus.INTERVIEW),

      supabase
        .from('applications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', ApplicationStatus.OFFER),

      supabase
        .from('user_profiles')
        .select('created_at')
        .eq('id', userId)
        .single(),
    ]);

  let activeDays = 0;
  if (profileResult.data?.created_at) {
    const created = new Date(profileResult.data.created_at);
    const now = new Date();
    activeDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
  }

  return {
    totalApplications: appsResult.count ?? 0,
    jobsFoundToday: todayJobsResult.count ?? 0,
    pendingReview: pendingResult.count ?? 0,
    interviewsScheduled: interviewResult.count ?? 0,
    offersReceived: offerResult.count ?? 0,
    activeDays,
  };
}