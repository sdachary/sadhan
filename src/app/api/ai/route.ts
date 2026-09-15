import { NextResponse } from "next/server";
import { runAI, TaskType } from "@/lib/ai/orchestrator";
import { getCache, setCache } from '@/lib/ai/ai-cache';
import { requireConsent } from "@/lib/dpdp/consent-check";
import { requireAuth, AuthError } from '@/lib/auth/auth';


const TIMEOUT_MS = 25000;

const VALID_TASKS: TaskType[] = ['resume_parse', 'job_match', 'cover_letter', 'company_research'];

interface RequestBody {
  task: TaskType;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  useCache?: boolean;
}

async function runAiWithTimeout(
  options: Omit<RequestBody, 'useCache'>,
  userId: string,
  cacheKey: string | null
): Promise<NextResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const result = await runAI(options, userId);

    clearTimeout(timeoutId);

    if (!result.success) {
      return NextResponse.json({
        success: false,
        error: result.error || "AI request failed",
        provider: result.provider
      }, { status: 500 });
    }

    if (cacheKey && result.content) {
      await setCache(userId, cacheKey, result.content, 24).catch(console.error);
    }

    return NextResponse.json({
      success: true,
      content: result.content,
      usage: result.usage,
      provider: result.provider,
      cached: false
    });
  } catch (fetchError) {
    clearTimeout(timeoutId);
    throw fetchError;
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);

    let body: RequestBody;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { task, prompt, systemPrompt, temperature, maxTokens, useCache = true } = body;

    if (!task || !prompt) {
      return NextResponse.json({ error: "Missing required fields: task, prompt" }, { status: 400 });
    }

    if (!VALID_TASKS.includes(task)) {
      return NextResponse.json({ error: `Invalid task. Must be one of: ${VALID_TASKS.join(', ')}` }, { status: 400 });
    }

    const userId = user.id;

    const consent = await requireConsent(userId, 'ai_processing');
    if (!consent.ok) {
      return NextResponse.json({
        success: false,
        error: 'AI processing requires your consent. Go to Settings → Privacy & Consent to enable it.',
        provider: 'consent-gate',
      }, { status: 403 });
    }

    const cacheKey = useCache ? `${task}:${Buffer.from(prompt).toString('base64').slice(0, 50)}` : null;

    if (cacheKey) {
      const cached = await getCache(userId, cacheKey);
      if (cached) {
        return NextResponse.json({
          success: true,
          content: cached,
          cached: true,
          provider: "cache"
        });
      }
    }

    return await runAiWithTimeout({ task, prompt, systemPrompt, temperature, maxTokens }, userId, cacheKey);

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("[AI] Route error:", error);

    if (error.name === 'AbortError') {
      return NextResponse.json({ error: "Request timed out" }, { status: 504 });
    }

    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  }
}
