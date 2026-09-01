import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { encryptPassword, EncryptedData } from "@/lib/security/credential-vault";
import { requireAuth, AuthError } from '@/lib/auth/auth';


const VALID_PORTALS = ['linkedin', 'indeed', 'naukri', 'glassdoor', 'foundit'] as const;
type PortalType = typeof VALID_PORTALS[number];

interface ConnectRequest {
  portal: string;
  email: string;
  password: string;
}

function isValidPortal(portal: string): portal is PortalType {
  return VALID_PORTALS.includes(portal as PortalType);
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const body: ConnectRequest = await request.json();
    const { portal, email, password } = body;

    if (!portal || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'portal, email, and password are required' },
        { status: 400 }
      );
    }

    if (!isValidPortal(portal.toLowerCase())) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Invalid portal. Must be one of: ${VALID_PORTALS.join(', ')}` 
        },
        { status: 400 }
      );
    }

    const normalizedPortal = portal.toLowerCase() as PortalType;

    const encryptedData = await encryptPassword(password);
    const encryptedDataString = JSON.stringify(encryptedData);

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    const { data: existingData, error: fetchError } = await supabase
      .from('portal_credentials')
      .select('id')
      .eq('user_id', user.id)
      .eq('portal', normalizedPortal)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    let result;
    if (existingData) {
      const { data, error } = await supabase
        .from('portal_credentials')
        .update({
          email,
          password_encrypted: encryptedDataString,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingData.id)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      const { data, error } = await supabase
        .from('portal_credentials')
        .insert({
          user_id: user.id,
          portal: normalizedPortal,
          email,
          password_encrypted: encryptedDataString,
        })
        .select()
        .single();

      if (error) throw error;
      result = data;
    }

    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('connected_portals')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('[PortalConnect] Profile fetch error:', profileError);
    }

    const currentPortals: string[] = profileData?.connected_portals || [];
    if (!currentPortals.includes(normalizedPortal)) {
      currentPortals.push(normalizedPortal);
    }

    await supabase
      .from('user_profiles')
      .update({ 
        connected_portals: currentPortals,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    return NextResponse.json({
      success: true,
      message: `Successfully connected to ${normalizedPortal}`,
      data: {
        id: result.id,
        portal: result.portal,
        email: result.email,
        connected_at: result.created_at,
      },
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[PortalConnect] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to connect portal' },
      { status: 500 }
    );
  }
}
