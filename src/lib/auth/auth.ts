import { getSupabase } from '@/lib/db/supabase';

export async function getAuthUser(request: Request): Promise<{ id: string; email?: string } | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const authHeader = request.headers.get("authorization");
  let token: string | null = null;
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  } else {
    const cookieHeader = request.headers.get("cookie");
    const match = cookieHeader?.match(/sb-access-token=([^;]+)/);
    if (match) token = match[1];
  }

  if (token) {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (!error && user) return { id: user.id, email: user.email };
  }
  return null;
}
