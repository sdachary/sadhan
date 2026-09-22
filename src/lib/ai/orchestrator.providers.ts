import { getEnv } from '../config/env';

export interface AIResponse {
  success: boolean;
  content?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  error?: string;
  provider: string;
  cached?: boolean;
}

export interface ProviderOptions {
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  apiKey?: string;
}

const TIMEOUT_MS = 15000;

const DEFAULT_MODEL_PARAMS = {
  temperature: 0.7,
  maxTokens: 4096,
};

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number = TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

function buildMessages(
  prompt: string,
  systemPrompt?: string
): Array<{ role: string; content: string }> {
  const messages: Array<{ role: string; content: string }> = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });
  return messages;
}

function failure(provider: string, errorLabel: string, error: unknown): AIResponse {
  const message = error instanceof Error ? error.message : `Unknown ${errorLabel} error`;
  console.error(`[AI] ${errorLabel} error:`, message);
  return { success: false, error: message, provider };
}

async function runChatCompletions(
  provider: 'groq' | 'openrouter',
  errorLabel: 'Groq' | 'OpenRouter',
  url: string,
  extraHeaders: Record<string, string>,
  defaultModel: string,
  prompt: string,
  model: string,
  options: ProviderOptions = {}
): Promise<AIResponse> {
  try {
    const apiKey = options.apiKey || (provider === 'groq' ? getEnv().ai.groq.apiKey : getEnv().ai.openrouter.apiKey);

    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      body: JSON.stringify({
        model,
        messages: buildMessages(prompt, options.systemPrompt),
        temperature: options.temperature ?? DEFAULT_MODEL_PARAMS.temperature,
        max_tokens: options.maxTokens ?? DEFAULT_MODEL_PARAMS.maxTokens,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `${errorLabel} error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.choices[0]?.message?.content || '',
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
      provider,
    };
  } catch (error) {
    return failure(provider, errorLabel, error);
  }
}

export async function runGroq(
  prompt: string,
  model: string = 'llama-3.3-70b-versatile',
  options: ProviderOptions = {}
): Promise<AIResponse> {
  return runChatCompletions('groq', 'Groq', 'https://api.groq.com/openai/v1/chat/completions', {}, 'llama-3.3-70b-versatile', prompt, model, options);
}

export async function runOpenRouter(
  prompt: string,
  model: string = 'google/gemini-2.0-flash-lite:free',
  options: ProviderOptions = {}
): Promise<AIResponse> {
  return runChatCompletions(
    'openrouter',
    'OpenRouter',
    'https://openrouter.ai/api/v1/chat/completions',
    {
      'HTTP-Referer': 'https://sadhan.vayalabs.in',
      'X-Title': 'SADHAN',
    },
    'google/gemini-2.0-flash-lite:free',
    prompt,
    model,
    options
  );
}

export async function runWorkersAI(
  prompt: string,
  model: string = '@cf/meta/llama-3.1-8b-instruct',
  options: ProviderOptions = {}
): Promise<AIResponse> {
  try {
    const env = getEnv();
    if (!env.ai.workersAi) {
      return { success: false, error: 'Workers AI not configured', provider: 'workers-ai' };
    }
    const { apiToken, accountId } = env.ai.workersAi;

    const response = await fetchWithTimeout(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1/run/${model}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: buildMessages(prompt, options.systemPrompt),
          temperature: options.temperature ?? DEFAULT_MODEL_PARAMS.temperature,
          max_tokens: options.maxTokens ?? DEFAULT_MODEL_PARAMS.maxTokens,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.errors?.[0]?.message || `Workers AI error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.result.response,
      usage: {
        promptTokens: data.result.meta?.tokens_prompt || 0,
        completionTokens: data.result.meta?.tokens_completion || 0,
        totalTokens: (data.result.meta?.tokens_prompt || 0) + (data.result.meta?.tokens_completion || 0),
      },
      provider: 'workers-ai',
    };
  } catch (error) {
    return failure('workers-ai', 'Workers AI', error);
  }
}

export async function runProvider(
  provider: string,
  prompt: string,
  options: ProviderOptions = {}
): Promise<AIResponse> {
  switch (provider) {
    case 'workers-ai':
      return runWorkersAI(prompt, undefined, options);
    case 'groq':
      return runGroq(prompt, undefined, { ...options, apiKey: options.apiKey });
    case 'openrouter':
      return runOpenRouter(prompt, undefined, { ...options, apiKey: options.apiKey });
    default:
      return {
        success: false,
        error: `Unknown provider: ${provider}`,
        provider,
      };
  }
}