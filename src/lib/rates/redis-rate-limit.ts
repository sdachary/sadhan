import Redis from 'ioredis';

// Node-runtime only. Next.js middleware runs on the Edge runtime (no TCP/Redis),
// so this is used from API route handlers, not middleware.
let client: Redis | null = null;
let lastErrorAt = 0;

function getClient(): Redis | null {
  const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379/0';
  if (!client) {
    client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 1000,
      enableOfflineQueue: false,
    });
    client.on('error', (err) => {
      console.error('[Redis] connection error:', err.message);
      lastErrorAt = Date.now();
    });
  }
  return client;
}

export async function checkRedisRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; retryAfter: number | null }> {
  const redis = getClient();
  if (!redis) return { allowed: true, remaining: limit, retryAfter: null };

  try {
    if (redis.status !== 'ready') await redis.connect();
    const now = Date.now();
    const windowKey = `rl:${key}:${Math.floor(now / windowMs)}`;
    const count = await redis.incr(windowKey);
    if (count === 1) {
      await redis.expire(windowKey, Math.ceil(windowMs / 1000));
    }
    const remaining = Math.max(0, limit - count);
    return {
      allowed: count <= limit,
      remaining,
      retryAfter: remaining === 0 ? Math.ceil((windowMs - (now % windowMs)) / 1000) : null,
    };
  } catch (err) {
    if (Date.now() - lastErrorAt > 60_000) {
      console.error('[Redis] rate limit check failed, failing open:', err);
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
