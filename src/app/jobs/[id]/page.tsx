import { notFound } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import { JobDetailsClient } from './JobDetailsClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getApplication(id: string) {
  const supabase = getSupabase();
  
  if (!supabase) {
    return null;
  }
  
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error || !data) {
    return null;
  }
  
  return data;
}

export default async function JobDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const application = await getApplication(id);
  
  if (!application) {
    notFound();
  }
  
  return <JobDetailsClient initialApplication={application} />;
}
