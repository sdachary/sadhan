import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


interface DisconnectRequest {
  portal: string;
}

export async function DELETE(request: Request) {
  try {
    const user = await requireAuth(request);
    const body: DisconnectRequest = await request.json();
    const { portal } = body;

    if (!portal) {
      return NextResponse.json(
        { success: false, error: 'portal is required' },
        { status: 400 }
      );
    }

    const normalizedPortal = portal.toLowerCase();

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    const { error: deleteError } = await supabase
      .from('portal_credentials')
      .delete()
      .eq('user_id', user.id)
      .eq('portal', normalizedPortal);

    if (deleteError) {
      throw deleteError;
    }

    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('connected_portals')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('[PortalDisconnect] Profile fetch error:', profileError);
    }

    if (profileData?.connected_portals) {
      const updatedPortals = (profileData.connected_portals as string[])
        .filter(p => p !== normalizedPortal);

      await supabase
        .from('user_profiles')
        .update({ 
          connected_portals: updatedPortals,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
    }

    return NextResponse.json({
      success: true,
      message: `Successfully disconnected from ${normalizedPortal}`,
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[PortalDisconnect] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to disconnect portal' },
      { status: 500 }
    );
  }
}
