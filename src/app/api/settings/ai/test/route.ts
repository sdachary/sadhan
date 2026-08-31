import { NextResponse } from "next/server";
import { getAuthUser } from '@/lib/auth/auth';
import { getSupabase } from '@/lib/db/supabase';
import { decryptPassword, validateEncryptedData } from '@/lib/security/credential-vault';

const PROVIDER_URLS: Record<string, string> = {
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent',
  openai: 'https://api.openai.com/v1/chat/completions',
  claude: 'https://api.anthropic.com/v1/messages',
};

function getHeaders(provider: string, apiKey: string): Record<string, string> {
  const base: Record<string, string> = { 'Content-Type': 'application/json' };
  switch (provider) {
    case 'gemini':
      return base;
    case 'claude':
      return { ...base, 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' };
    default:
      return { ...base, 'Authorization': `Bearer ${apiKey}` };
  }
}

function getRequestBody(provider: string): string {
  switch (provider) {
    case 'gemini':
      return JSON.stringify({ contents: [{ parts: [{ text: 'hello' }] }] });
    case 'claude':
      return JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'hello' }],
      });
    default:
      return JSON.stringify({
        model: provider === 'openrouter' ? 'google/gemini-2.0-flash-lite:free' : 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'hello' }],
        max_tokens: 10,
      });
  }
}

function sanitizeErrorMessage(message: string, inputKey?: string): string {
  if (!message) return 'Unknown error';
  let sanitized = message;
  if (inputKey) {
    sanitized = sanitized.replace(new RegExp(inputKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '[REDACTED]');
  }
  sanitized = sanitized.replace(/[A-Za-z0-9_-]{20,}/g, '[REDACTED]');
  return sanitized;
}

async function loadUserApiKey(userId: string, provider: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('user_ai_settings')
    .select('api_key_encrypted, provider')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;
  if (data.provider !== provider) return null;

  try {
    const encryptedData = JSON.parse(data.api_key_encrypted);
    if (!validateEncryptedData(encryptedData)) return null;
    return await decryptPassword(encryptedData);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { provider, apiKey } = body;

    if (!provider) {
      return NextResponse.json(
        { success: false, error: 'Provider is required' },
        { status: 400 }
      );
    }

    const url = PROVIDER_URLS[provider];
    if (!url) {
      return NextResponse.json(
        { success: false, error: `Unknown provider: ${provider}` },
        { status: 400 }
      );
    }

    let keyToUse = apiKey?.trim();
    if (!keyToUse) {
      keyToUse = await loadUserApiKey(user.id, provider);
      if (!keyToUse) {
        return NextResponse.json(
          { success: false, error: 'No API key stored for this provider' },
          { status: 400 }
        );
      }
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const startTime = Date.now();
      const testBody = getRequestBody(provider);
      const fetchUrl = provider === 'gemini'
        ? `${url}?key=${keyToUse}`
        : url;

      const response = await fetch(fetchUrl, {
        method: 'POST',
        headers: getHeaders(provider, keyToUse),
        body: testBody,
        signal: controller.signal,
      });

      const latency = Date.now() - startTime;

      if (response.ok) {
        return NextResponse.json({
          success: true,
          latency,
          message: `Connected successfully (${latency}ms)`,
        });
      }

      const errorData = await response.json().catch(() => ({}));
      const rawErrorMessage = errorData.error?.message
        || errorData.error?.toString()
        || `HTTP ${response.status}`;
      const errorMessage = sanitizeErrorMessage(rawErrorMessage, keyToUse);

      return NextResponse.json({
        success: false,
        latency,
        error: errorMessage,
        message: `Failed: ${errorMessage}`,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (error: any) {
    const message = error.name === 'AbortError'
      ? 'Connection timed out (10s)'
      : sanitizeErrorMessage(error.message || 'Unknown error');
    return NextResponse.json({
      success: false,
      error: message,
      message,
    });
  }
}
