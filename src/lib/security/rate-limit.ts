interface RateLimitConfig {
  max: number;
  window: number;
}

const inMemoryStore = new Map<string, { count: number; resetAt: number }>();

export const RATE_LIMITS: Record<string, RateLimitConfig> = {
  api: { max: 100, window: 60 },
  upload: { max: 10, window: 3600 },
};

function cleanupStore(): void {
  const now = Date.now();
  for (const [key, value] of inMemoryStore.entries()) {
    if (value.resetAt < now) {
      inMemoryStore.delete(key);
    }
  }
}

setInterval(cleanupStore, 60000);

export function rateLimit(ip: string, action: string): { allowed: boolean; remaining: number } {
  const key = `${ip}:${action}`;
  const config = RATE_LIMITS[action] ?? RATE_LIMITS.api;
  const now = Date.now();

  const entry = inMemoryStore.get(key);

  if (!entry || entry.resetAt < now) {
    inMemoryStore.set(key, {
      count: 1,
      resetAt: now + config.window * 1000,
    });
    return { allowed: true, remaining: config.max - 1 };
  }

  if (entry.count >= config.max) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: config.max - entry.count };
}