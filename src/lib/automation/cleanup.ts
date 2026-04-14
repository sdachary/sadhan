import { SupabaseClient } from '@supabase/supabase-js';

const OLD_FILE_THRESHOLD_DAYS = 90;
const OLD_FILE_THRESHOLD_MS = OLD_FILE_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;

export async function cleanupOldFiles(
  supabase: SupabaseClient<any, any, any>
): Promise<{ deleted: number; freedMb: number }> {
  if (!supabase) {
    return { deleted: 0, freedMb: 0 };
  }

  const cutoffDate = new Date(Date.now() - OLD_FILE_THRESHOLD_MS).toISOString();

  const { data: oldFiles, error: listError } = await supabase
    .storage
    .from('resumes')
    .list('', {
      limit: 1000,
    });

  if (listError || !oldFiles) {
    console.error('Failed to list storage files:', listError?.message);
    return { deleted: 0, freedMb: 0 };
  }

  const toDelete = oldFiles.filter((file) => {
    const createdAt = file.created_at;
    return createdAt && new Date(createdAt).getTime() < Date.now() - OLD_FILE_THRESHOLD_MS;
  });

  if (toDelete.length === 0) {
    return { deleted: 0, freedMb: 0 };
  }

  const fileNames = toDelete.map((f) => f.name);
  const totalSize = toDelete.reduce((sum, f) => sum + (f.metadata?.size || 0), 0);

  const { error: deleteError } = await supabase.storage
    .from('resumes')
    .remove(fileNames);

  if (deleteError) {
    console.error('Failed to delete old files:', deleteError.message);
    return { deleted: 0, freedMb: 0 };
  }

  return {
    deleted: toDelete.length,
    freedMb: Math.round((totalSize / (1024 * 1024)) * 100) / 100,
  };
}

export async function getStorageUsage(
  supabase: SupabaseClient<any, any, any>,
  userId: string
): Promise<{ totalMb: number; fileCount: number }> {
  if (!supabase || !userId) {
    return { totalMb: 0, fileCount: 0 };
  }

  const { data: files, error } = await supabase.storage
    .from('resumes')
    .list(userId, {
      limit: 1000,
    });

  if (error || !files) {
    console.error('Failed to list user files:', error?.message);
    return { totalMb: 0, fileCount: 0 };
  }

  const fileCount = files.length;
  const totalBytes = files.reduce((sum, f) => sum + (f.metadata?.size || 0), 0);
  const totalMb = Math.round((totalBytes / (1024 * 1024)) * 100) / 100;

  return { totalMb, fileCount };
}
