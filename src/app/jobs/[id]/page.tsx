import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getSupabase } from '@/lib/supabase';
import { JobDetails } from '@/components/jobs/JobDetails';

export const runtime = 'edge';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getApplication(id: string) {
  const supabase = getSupabase();
  if (!supabase) return null;
  
  const { data } = await supabase
    .from('applications')
    .select('*')
    .eq('id', id)
    .single();
  
  return data;
}

const STATUS_COLORS: Record<string, string> = {
  FOUND: 'bg-blue-100 text-blue-800',
  APPLIED: 'bg-amber-100 text-amber-800',
  VIEWED: 'bg-purple-100 text-purple-800',
  INTERVIEW: 'bg-emerald-100 text-emerald-800',
  OFFER: 'bg-rose-100 text-rose-800',
  REJECTED: 'bg-gray-100 text-gray-800',
};

export default async function JobDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const application = await getApplication(id);
  
  if (!application) {
    notFound();
  }
  
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to applications
      </Link>
      
      <JobDetails application={application} />
      
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[application.status] || 'bg-gray-100 text-gray-800'}`}>
            {application.status}
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {application.job_url && (
            <a
              href={application.job_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Apply Now
            </a>
          )}
          
          <button className="flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Cover Letter
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Resume
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
        <div className="p-4 border border-gray-100 rounded-xl bg-gray-50 min-h-[120px]">
          {application.notes || (
            <p className="text-gray-400 italic">No notes yet. Use the API to add notes.</p>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Note: Full note editing coming soon. Currently via API.
        </p>
      </div>
    </div>
  );
}
