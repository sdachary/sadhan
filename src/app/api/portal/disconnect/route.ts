import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


interface DisconnectRequest {
  userId: string;
  portal: string;
}

export async function DELETE(request: Request) {
  try {
    const body: DisconnectRequest = await request.json();
    const { userId, portal } = body;

    if (!userId || !portal) {
      return NextResponse.json(
        { success: false, error: 'userId and portal are required' },
        { status: 400 }
      );
    }

    const normalizedPortal = portal.toLowerCase();

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    const { error: deleteError } = await supabase
      .from('portal_credentials')
      .delete()
      .eq('user_id', userId)
      .eq('portal', normalizedPortal);

    if (deleteError) {
      throw deleteError;
    }

    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('connected_portals')
      .eq('id', userId)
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
        .eq('id', userId);
    }

    return NextResponse.json({
      success: true,
      message: `Successfully disconnected from ${normalizedPortal}`,
    });

  } catch (error: any) {
    console.error('[PortalDisconnect] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to disconnect portal' },
      { status: 500 }
    );
  }
}
