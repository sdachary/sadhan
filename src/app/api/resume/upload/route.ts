import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


const STORAGE_LIMIT_MB = 30;
const STORAGE_LIMIT_BYTES = STORAGE_LIMIT_MB * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const userPrefix = `${user.id}/`;
    const { data: userFiles, error: listError } = await supabase.storage.from('resumes').list(userPrefix);
    
    if (!listError && userFiles) {
      let totalSize = userFiles.reduce((acc: number, f: any) => acc + (f.metadata?.size || 0), 0);
      
      if (totalSize > STORAGE_LIMIT_BYTES) {
        const sortedFiles = [...userFiles].sort((a, b) => 
          new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
        );

        const filesToDelete: string[] = [];
        for (const f of sortedFiles) {
          if (totalSize <= STORAGE_LIMIT_BYTES * 0.8) break;
          filesToDelete.push(`${user.id}/${f.name}`);
          totalSize -= (f.metadata?.size || 0);
        }

        if (filesToDelete.length > 0) {
          await supabase.storage.from('resumes').remove(filesToDelete);
        }
      }
    }

    const fileName = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const fileBuffer = await file.arrayBuffer();

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      throw uploadError;
    }

    // ponytail: resumes bucket is private (owner-only storage RLS); return a signed URL so
    // the file is never exposed via a public, unauthenticated link.
    const { data: signed, error: signedError } = await supabase.storage
      .from('resumes')
      .createSignedUrl(fileName, 60 * 60 * 24);

    if (signedError || !signed?.signedUrl) {
      throw signedError || new Error('Failed to generate signed URL');
    }

    return NextResponse.json({ url: signed.signedUrl });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 });
  }
}
