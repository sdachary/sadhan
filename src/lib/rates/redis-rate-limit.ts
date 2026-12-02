// Upstash Redis over REST. Works on Node AND on Cloudflare Workers/Pages
// Functions — ioredis is a TCP client and could not run on edge runtimes,
// which is why sadhan's rate limits were pinned to the oradb standalone.
// Env: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (Upstash console).
let lastErrorAt = 0;

async function upstash(command: string): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error('UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set');
  }

  const res = await fetch(`${url.replace(/\/$/, '')}/${command}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Upstash ${command.split('/')[0]} failed: HTTP ${res.status}`);

  const body = (await res.json()) as { result?: number };
  if (typeof body.result !== 'number') {
    throw new Error(`Upstash ${command.split('/')[0]} returned no count`);
  }
  return body.result;
}

export async function checkRedisRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; retryAfter: number | null }> {
  try {
    const now = Date.now();
    const windowKey = `rl:${key}:${Math.floor(now / windowMs)}`;
    const encoded = encodeURIComponent(windowKey);
    const count = await upstash(`incr/${encoded}`);
    if (count === 1) {
      await upstash(`expire/${encoded}/${Math.ceil(windowMs / 1000)}`);
    }
    const remaining = Math.max(0, limit - count);
    return {
      allowed: count <= limit,
      remaining,
      retryAfter: remaining === 0 ? Math.ceil((windowMs - (now % windowMs)) / 1000) : null,
    };
  } catch (err) {
    if (Date.now() - lastErrorAt > 60_000) {
      console.error('[Upstash] rate limit check failed, failing open:', err);
      lastErrorAt = Date.now();
    }
    return { allowed: true, remaining: limit, retryAfter: null };
  }
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}
