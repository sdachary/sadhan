interface ClientAIResponse {
  success: boolean;
  content?: string;
  error?: string;
  provider: string;
}

interface AIOptions {
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number = 30000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

export async function clientRunGroq(
  prompt: string,
  apiKey: string,
  model: string = 'llama-3.3-70b-versatile',
  options: AIOptions = {}
): Promise<ClientAIResponse> {
  try {
    const messages: Array<{ role: string; content: string }> = [];
    if (options.systemPrompt) messages.push({ role: 'system', content: options.systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const response = await fetchWithTimeout(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 4096,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Groq error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.choices[0]?.message?.content || '',
      provider: 'groq',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown Groq error',
      provider: 'groq',
    };
  }
}

export async function clientRunOpenRouter(
  prompt: string,
  apiKey: string,
  model: string = 'google/gemini-2.0-flash-lite:free',
  options: AIOptions = {}
): Promise<ClientAIResponse> {
  try {
    const messages: Array<{ role: string; content: string }> = [];
    if (options.systemPrompt) messages.push({ role: 'system', content: options.systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const response = await fetchWithTimeout(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://unnati.app',
          'X-Title': 'UNNATI',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 4096,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `OpenRouter error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.choices[0]?.message?.content || '',
      provider: 'openrouter',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown OpenRouter error',
      provider: 'openrouter',
    };
  }
}

export async function clientRunGemini(
  prompt: string,
  apiKey: string,
  model: string = 'gemini-2.0-flash-lite',
  options: AIOptions = {}
): Promise<ClientAIResponse> {
  try {
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
    if (options.systemPrompt) {
      contents.push({ role: 'user', parts: [{ text: options.systemPrompt + '\n\n' + prompt }] });
    } else {
      contents.push({ role: 'user', parts: [{ text: prompt }] });
    }

    const response = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: options.temperature ?? 0.7,
            maxOutputTokens: options.maxTokens ?? 4096,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Gemini error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return { success: true, content, provider: 'gemini' };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown Gemini error',
      provider: 'gemini',
    };
  }
}

export async function clientRunOpenAI(
  prompt: string,
  apiKey: string,
  model: string = 'gpt-4o-mini',
  options: AIOptions = {}
): Promise<ClientAIResponse> {
  try {
    const messages: Array<{ role: string; content: string }> = [];
    if (options.systemPrompt) messages.push({ role: 'system', content: options.systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const response = await fetchWithTimeout(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 4096,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `OpenAI error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.choices[0]?.message?.content || '',
      provider: 'openai',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown OpenAI error',
      provider: 'openai',
    };
  }
}

export async function clientRunClaude(
  prompt: string,
  apiKey: string,
  model: string = 'claude-3-haiku-20240307',
  options: AIOptions = {}
): Promise<ClientAIResponse> {
  try {
    const messages: Array<{ role: string; content: string }> = [];
    messages.push({ role: 'user', content: prompt });

    const response = await fetchWithTimeout(
      'https://api.anthropic.com/v1/messages',
      {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          max_tokens: options.maxTokens ?? 4096,
          system: options.systemPrompt,
          messages,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Claude error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.content?.[0]?.text || '',
      provider: 'claude',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown Claude error',
      provider: 'claude',
    };
  }
}

export type ClientProvider = 'groq' | 'openrouter' | 'gemini' | 'openai' | 'claude';

const PROVIDER_RUNNERS: Record<ClientProvider, (prompt: string, apiKey: string, model: string, options: AIOptions) => Promise<ClientAIResponse>> = {
  groq: clientRunGroq,
  openrouter: clientRunOpenRouter,
  gemini: clientRunGemini,
  openai: clientRunOpenAI,
  claude: clientRunClaude,
};

export async function clientRunAI(
  provider: ClientProvider,
  prompt: string,
  apiKey: string,
  model?: string,
  options: AIOptions = {}
): Promise<ClientAIResponse> {
  const runner = PROVIDER_RUNNERS[provider];
  if (!runner) {
    return { success: false, error: `Unknown provider: ${provider}`, provider };
  }
  return runner(prompt, apiKey, model || '', options);
}
