import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


const STORAGE_LIMIT_MB = 30;
const STORAGE_LIMIT_BYTES = STORAGE_LIMIT_MB * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized. Check your environment variables." }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 1. Audit Bucket Size & Auto-Cleanup
    const { data: files, error: listError } = await supabase.storage.from('resumes').list();
    
    if (listError) {
      console.error("Storage list error:", listError);
    } else if (files) {
      let totalSize = files.reduce((acc: number, f: any) => acc + (f.metadata?.size || 0), 0);
      
      if (totalSize > STORAGE_LIMIT_BYTES) {
        // Sort by oldest first
        const sortedFiles = [...files].sort((a, b) => 
          new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
        );

        const filesToDelete: string[] = [];
        for (const f of sortedFiles) {
          if (totalSize <= STORAGE_LIMIT_BYTES * 0.8) break; // Prune down to 80% of limit
          filesToDelete.push(f.name);
          totalSize -= (f.metadata?.size || 0);
        }

        if (filesToDelete.length > 0) {
          await supabase.storage.from('resumes').remove(filesToDelete);
          console.log(`Auto-cleanup: Removed ${filesToDelete.length} old resumes.`);
        }
      }
    }

    // 2. Perform the Upload
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-0.]/g, '_')}`;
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

    // 3. Get Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('resumes')
      .getPublicUrl(fileName);

    return NextResponse.json({ url: publicUrl });

  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 });
  }
}
