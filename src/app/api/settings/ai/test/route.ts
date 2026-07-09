import { NextResponse } from "next/server";
export const runtime = "edge";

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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { provider, apiKey } = body;

    if (!provider || !apiKey) {
      return NextResponse.json(
        { success: false, error: 'Provider and API key are required' },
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

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const startTime = Date.now();
      const testBody = getRequestBody(provider);
      const fetchUrl = provider === 'gemini'
        ? `${url}?key=${apiKey}`
        : url;

      const response = await fetch(fetchUrl, {
        method: 'POST',
        headers: getHeaders(provider, apiKey),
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
      const errorMessage = errorData.error?.message
        || errorData.error?.toString()
        || `HTTP ${response.status}`;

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
      : error.message || 'Unknown error';
    return NextResponse.json({
      success: false,
      error: message,
      message,
    });
  }
}
