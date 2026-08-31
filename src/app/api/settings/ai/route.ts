import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { encryptPassword, decryptPassword, validateEncryptedData } from "@/lib/security/credential-vault";

const VALID_PROVIDERS = ['groq', 'openrouter', 'gemini', 'openai', 'claude'] as const;

interface AISettingsBody {
  provider: string;
  apiKey?: string;
  model: string;
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('user_ai_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    if (!data) {
      return NextResponse.json({ success: true, settings: null });
    }

    let hasKey = false;
    let maskedKey: string | null = null;

    try {
      const encryptedData = JSON.parse(data.api_key_encrypted);
      if (validateEncryptedData(encryptedData)) {
        hasKey = true;
        const encryptedBase64 = encryptedData.encrypted;
        if (encryptedBase64.length >= 4) {
          const last4 = encryptedBase64.slice(-4);
          maskedKey = `sk-…${last4}`;
        }
      }
    } catch {
      hasKey = false;
      maskedKey = null;
    }

    return NextResponse.json({
      success: true,
      settings: {
        provider: data.provider,
        model: data.model,
        hasKey,
        maskedKey,
        updatedAt: data.updated_at,
      },
    });
  } catch (error: any) {
    console.error('[AISettings] GET error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body: AISettingsBody = await request.json();
    const { provider, apiKey, model } = body;

    if (!provider) {
      return NextResponse.json(
        { success: false, error: 'Provider is required' },
        { status: 400 }
      );
    }

    if (!VALID_PROVIDERS.includes(provider as any)) {
      return NextResponse.json(
        { success: false, error: `Invalid provider. Must be one of: ${VALID_PROVIDERS.join(', ')}` },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('user_ai_settings')
      .select('id, api_key_encrypted')
      .eq('user_id', user.id)
      .single();

    let encryptedDataString: string;
    const hasApiKey = apiKey && apiKey.trim().length > 0;

    if (hasApiKey) {
      const encryptedData = await encryptPassword(apiKey.trim());
      encryptedDataString = JSON.stringify(encryptedData);
    } else if (existing) {
      try {
        const encryptedData = JSON.parse(existing.api_key_encrypted);
        if (!validateEncryptedData(encryptedData)) {
          return NextResponse.json(
            { success: false, error: 'No API key stored and none provided' },
            { status: 400 }
          );
        }
        encryptedDataString = existing.api_key_encrypted;
      } catch {
        return NextResponse.json(
          { success: false, error: 'No API key stored and none provided' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, error: 'API key is required for first-time setup' },
        { status: 400 }
      );
    }

    let result;
    if (existing) {
      const { data, error } = await supabase
        .from('user_ai_settings')
        .update({
          provider,
          api_key_encrypted: encryptedDataString,
          model: model || 'llama-3.3-70b-versatile',
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      const profileId = profileData?.id || user.id;

      const { data, error } = await supabase
        .from('user_ai_settings')
        .insert({
          user_id: user.id,
          provider,
          api_key_encrypted: encryptedDataString,
          model: model || 'llama-3.3-70b-versatile',
        })
        .select()
        .single();

      if (error) throw error;
      result = data;
    }

    return NextResponse.json({
      success: true,
      message: `AI settings saved for ${provider}`,
    });
  } catch (error: any) {
    console.error('[AISettings] POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save settings' },
      { status: 500 }
    );
  }
}
