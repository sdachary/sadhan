import { SupabaseClient } from '@supabase/supabase-js';

export interface TimelineEvent {
  id: string;
  application_id: string;
  type: 'status_change' | 'note_added' | 'cover_letter_generated';
  old_value?: string;
  new_value?: string;
  created_at: string;
}

export async function getTimeline(
  supabase: SupabaseClient<any, any, any>,
  applicationId: string
): Promise<TimelineEvent[]> {
  if (!supabase || !applicationId) {
    return [];
  }

  const { data, error } = await supabase
    .from('application_timeline')
    .select('*')
    .eq('application_id', applicationId)
    .order('created_at', { ascending: true });

  if (error || !data) {
    console.error('Failed to fetch timeline:', error?.message);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    application_id: row.application_id,
    type: row.type,
    old_value: row.old_value,
    new_value: row.new_value,
    created_at: row.created_at,
  }));
}

export async function addTimelineEvent(
  supabase: SupabaseClient<any, any, any>,
  applicationId: string,
  type: TimelineEvent['type'],
  oldValue?: string,
  newValue?: string
): Promise<TimelineEvent | null> {
  if (!supabase || !applicationId) {
    return null;
  }

  const { data, error } = await supabase
    .from('application_timeline')
    .insert({
      application_id: applicationId,
      type,
      old_value: oldValue,
      new_value: newValue,
    })
    .select()
    .single();

  if (error || !data) {
    console.error('Failed to add timeline event:', error?.message);
    return null;
  }

  return {
    id: data.id,
    application_id: data.application_id,
    type: data.type,
    old_value: data.old_value,
    new_value: data.new_value,
    created_at: data.created_at,
  };
}
