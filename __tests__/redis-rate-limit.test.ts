import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { checkRedisRateLimit } from '@/lib/rates/redis-rate-limit';

const BASE = 'https://test.upstash.io';

let incrCount = 0;
let incrCalls = 0;
let expireCalls = 0;

beforeEach(() => {
  incrCount = 0;
  incrCalls = 0;
  expireCalls = 0;
  vi.stubEnv('UPSTASH_REDIS_REST_URL', BASE);
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-token');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string) => {
      const url = String(input);
      if (url.includes('/incr/')) {
        incrCalls += 1;
        incrCount += 1;
        return { ok: true, status: 200, json: async () => ({ result: incrCount }) };
      }
      if (url.includes('/expire/')) {
        expireCalls += 1;
        return { ok: true, status: 200, json: async () => ({ result: 1 }) };
      }
      throw new Error(`unexpected request: ${url}`);
    })
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('checkRedisRateLimit (Upstash REST)', () => {
  it('increments the window key and sets the TTL on the first hit', async () => {
    const rl = await checkRedisRateLimit('login:ip:127.0.0.1', 10, 60_000);

    expect(rl.allowed).toBe(true);
    expect(rl.remaining).toBe(9);
    expect(incrCalls).toBe(1);
    expect(expireCalls).toBe(1);
  });

  it('does not extend the TTL on later hits in the same window', async () => {
    await checkRedisRateLimit('login:ip:127.0.0.1', 10, 60_000);
    await checkRedisRateLimit('login:ip:127.0.0.1', 10, 60_000);

    expect(incrCalls).toBe(2);
    expect(expireCalls).toBe(1);
  });

  it('blocks once the limit is reached and reports a retryAfter', async () => {
    const first = await checkRedisRateLimit('login:ip:127.0.0.1', 1, 60_000);
    const second = await checkRedisRateLimit('login:ip:127.0.0.1', 1, 60_000);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(false);
    expect(second.remaining).toBe(0);
    expect(second.retryAfter).toBeGreaterThan(0);
    expect(second.retryAfter).toBeLessThanOrEqual(60);
  });

  it('sends the bearer token and a window-scoped key', async () => {
    await checkRedisRateLimit('login:ip:127.0.0.1', 10, 60_000);

    const [url, init] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(String(url)).toMatch(/^https:\/\/test\.upstash\.io\/incr\/rl%3Alogin%3Aip%3A127\.0\.0\.1%3A\d+$/);
    expect((init as RequestInit).method).toBe('POST');
    expect((init as RequestInit & { headers: Record<string, string> }).headers.Authorization).toBe(
      'Bearer test-token'
    );
  });

  it('fails open when Upstash is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down');
      })
    );

    const rl = await checkRedisRateLimit('login:ip:127.0.0.1', 10, 60_000);

    expect(rl.allowed).toBe(true);
    expect(rl.remaining).toBe(10);
    expect(rl.retryAfter).toBeNull();
  });

  it('fails open when the Upstash env vars are missing', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');

    const rl = await checkRedisRateLimit('login:ip:127.0.0.1', 10, 60_000);

    expect(rl.allowed).toBe(true);
    expect(incrCalls).toBe(0);
  });
});
