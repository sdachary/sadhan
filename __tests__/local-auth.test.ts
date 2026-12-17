import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, any>[]>,
  sent: [] as Array<{ to: string; subject: string; text: string; html?: string }>,
}));

vi.mock('@/lib/db/supabase', () => {
  type Row = Record<string, any>;
  type Filter = { column: string; value: any; op: 'eq' | 'is' | 'gt' | 'lte' };

  class FakeQuery {
    private table: string;
    private operation: 'select' | 'insert' | 'update' | 'delete' = 'select';
    private hasSelection = false;
    private payload: any;
    private filters: Filter[] = [];
    private orderBy: { column: string; ascending: boolean } | null = null;
    private maxRows: number | null = null;

    constructor(table: string) {
      this.table = table;
      mockState.tables[table] ||= [];
    }

    select() {
      this.hasSelection = true;
      return this;
    }

    insert(payload: any) {
      this.operation = 'insert';
      this.payload = payload;
      return this;
    }

    update(payload: any) {
      this.operation = 'update';
      this.payload = payload;
      return this;
    }

    delete() {
      this.operation = 'delete';
      return this;
    }

    eq(column: string, value: any) {
      this.filters.push({ column, value, op: 'eq' });
      return this;
    }

    is(column: string, value: any) {
      this.filters.push({ column, value, op: 'is' });
      return this;
    }

    gt(column: string, value: any) {
      this.filters.push({ column, value, op: 'gt' });
      return this;
    }

    lte(column: string, value: any) {
      this.filters.push({ column, value, op: 'lte' });
      return this;
    }

    order(column: string, options?: { ascending?: boolean }) {
      this.orderBy = { column, ascending: options?.ascending !== false };
      return this;
    }

    limit(count: number) {
      this.maxRows = count;
      return this;
    }

    private matches(row: Row): boolean {
      return this.filters.every(({ column, value, op }) => {
        if (op === 'eq') return row[column] === value;
        if (op === 'is') return value === null ? row[column] == null : row[column] === value;
        if (op === 'gt') return String(row[column]) > String(value);
        return String(row[column]) <= String(value);
      });
    }

    private execute(): { data: any; error: any } {
      const rows = mockState.tables[this.table];
      if (this.operation === 'insert') {
        const values = Array.isArray(this.payload) ? this.payload : [this.payload];
        const inserted = values.map((value: Row) => {
          const now = new Date().toISOString();
          const row: Row = {
            id: crypto.randomUUID(),
            created_at: now,
            updated_at: now,
            email_verified: false,
            ...value,
          };
          rows.push(row);
          return { ...row };
        });
        return { data: this.hasSelection ? inserted : inserted[0], error: null };
      }

      const matching = rows.filter((row) => this.matches(row));
      if (this.operation === 'select') {
        let out = matching.map((row) => ({ ...row }));
        if (this.orderBy) {
          const { column, ascending } = this.orderBy;
          out.sort((a, b) => {
            if (a[column] === b[column]) return 0;
            return (a[column] > b[column] ? 1 : -1) * (ascending ? 1 : -1);
          });
        }
        if (this.maxRows !== null) out = out.slice(0, this.maxRows);
        return { data: out, error: null };
      }
      if (this.operation === 'update') {
        for (const row of matching) Object.assign(row, this.payload);
        return { data: matching.map((row) => ({ ...row })), error: null };
      }

      mockState.tables[this.table] = rows.filter((row) => !this.matches(row));
      return { data: matching.map((row) => ({ ...row })), error: null };
    }

    async single() {
      const result = this.execute();
      if (result.data.length !== 1) {
        return { data: null, error: { code: 'PGRST116', message: 'not found' } };
      }
      return { data: result.data[0], error: null };
    }

    async maybeSingle() {
      const result = this.execute();
      // PostgREST: maybeSingle is null (no error) for zero rows, an error for many.
      if (result.data.length > 1) {
        return { data: null, error: { code: 'PGRST117', message: 'not unique' } };
      }
      return { data: result.data[0] || null, error: null };
    }

    then(onfulfilled: any, onrejected: any) {
      return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
    }
  }

  return {
    getSupabase: () => ({ from: (table: string) => new FakeQuery(table) }),
    getSupabaseForUser: () => ({ from: (table: string) => new FakeQuery(table) }),
  };
});

vi.mock('@/lib/email/sendEmail', () => ({
  sendEmail: vi.fn(async (message: any) => {
    mockState.sent.push(message);
    return true;
  }),
}));

vi.mock('@/lib/rates/redis-rate-limit', () => ({
  checkRedisRateLimit: vi.fn(async () => ({ allowed: true, remaining: 10, retryAfter: null })),
  getClientIp: vi.fn(() => '127.0.0.1'),
}));

vi.mock('@/lib/rates/rate-limit', () => ({
  checkAndIncrementDaily: vi.fn(async () => ({ allowed: true, remaining: 5 })),
}));

import { POST as authRoute } from '@/app/api/auth/route';
import { POST as otpRequest } from '@/app/api/auth/otp/request/route';
import { POST as otpVerify } from '@/app/api/auth/otp/verify/route';
import { POST as magicLinkRequest } from '@/app/api/auth/magic-link/request/route';
import { POST as magicLinkVerify } from '@/app/api/auth/magic-link/verify/route';
import { getAuthUser } from '@/lib/auth/auth';

function request(path: string, body?: any, headers: Record<string, string> = {}): Request {
  return new Request(`https://sadhan.test${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body || {}),
  });
}

function authCookie(response: Response): string {
  const cookies = response.headers.get('set-cookie') || '';
  const match = cookies.match(/sadhan_token=([^;]+)/);
  if (!match) throw new Error(`No sadhan_token cookie in ${cookies}`);
  return match[1];
}

function otpCode(subject: string): string {
  const message = mockState.sent.find((item) => item.subject === subject);
  if (!message) throw new Error(`No email sent with subject ${subject}`);
  const match = message.text.match(/code is (\d{6})/);
  if (!match) throw new Error(`No code in ${subject} email`);
  return match[1];
}

function linkToken(subject: string): string {
  const message = mockState.sent.find((item) => item.subject === subject);
  if (!message) throw new Error(`No email sent with subject ${subject}`);
  const match = message.text.match(/token=([A-Za-z0-9_-]+)/);
  if (!match) throw new Error(`No token in ${subject} email`);
  return match[1];
}

beforeEach(() => {
  mockState.tables = {};
  mockState.sent = [];
  vi.stubEnv('JWT_SECRET', 'test-secret-that-is-long-enough-for-hmac');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('passwordless auth', () => {
  it('signs in with an emailed OTP code and revokes the session on sign out', async () => {
    const requestResponse = await otpRequest(request('/api/auth/otp/request', { email: 'learner@example.com' }));
    expect(requestResponse.status).toBe(200);
    await vi.waitFor(() => {
      expect(mockState.sent.some((message) => message.subject === 'Your Sadhan sign-in code')).toBe(true);
    });
    const code = otpCode('Your Sadhan sign-in code');

    const verifyResponse = await otpVerify(request('/api/auth/otp/verify', {
      email: 'learner@example.com',
      code,
      name: 'Learner',
    }));
    expect(verifyResponse.status).toBe(200);
    const cookie = authCookie(verifyResponse);

    // The account is created by the verified code, with the email proven.
    const profile = mockState.tables.user_profiles[0];
    expect(profile.email).toBe('learner@example.com');
    expect(profile.name).toBe('Learner');
    expect(profile.email_verified).toBe(true);

    const session = await getAuthUser(new Request('https://sadhan.test/api/profile', {
      headers: { cookie: `sadhan_token=${cookie}` },
    }));
    expect(session?.id).toBe(profile.id);
    expect(session?.email).toBe('learner@example.com');

    const logoutResponse = await authRoute(request('/api/auth', { action: 'signOut' }, {
      cookie: `sadhan_token=${cookie}`,
    }));
    expect(logoutResponse.status).toBe(200);
    expect(await getAuthUser(new Request('https://sadhan.test/api/profile', {
      headers: { cookie: `sadhan_token=${cookie}` },
    }))).toBeNull();
  });

  it('rejects a wrong OTP code, counts the attempt and refuses a used code', async () => {
    await otpRequest(request('/api/auth/otp/request', { email: 'learner@example.com' }));
    const code = otpCode('Your Sadhan sign-in code');

    const wrong = await otpVerify(request('/api/auth/otp/verify', {
      email: 'learner@example.com',
      code: code === '000000' ? '111111' : '000000',
    }));
    expect(wrong.status).toBe(400);
    expect(mockState.tables.auth_challenges[0].attempts).toBe(1);

    const right = await otpVerify(request('/api/auth/otp/verify', {
      email: 'learner@example.com',
      code,
    }));
    expect(right.status).toBe(200);

    const replay = await otpVerify(request('/api/auth/otp/verify', {
      email: 'learner@example.com',
      code,
    }));
    expect(replay.status).toBe(400);
  });

  it('rejects an expired OTP code', async () => {
    await otpRequest(request('/api/auth/otp/request', { email: 'learner@example.com' }));
    const code = otpCode('Your Sadhan sign-in code');
    mockState.tables.auth_challenges[0].expires_at = new Date(Date.now() - 1000).toISOString();

    const response = await otpVerify(request('/api/auth/otp/verify', {
      email: 'learner@example.com',
      code,
    }));
    expect(response.status).toBe(400);
    expect(mockState.tables.user_profiles || []).toHaveLength(0);
  });

  it('signs in with a one-time magic link and refuses the second use', async () => {
    await otpRequest(request('/api/auth/otp/request', { email: 'learner@example.com' }));
    const code = otpCode('Your Sadhan sign-in code');
    await otpVerify(request('/api/auth/otp/verify', { email: 'learner@example.com', code }));

    const linkResponse = await magicLinkRequest(request('/api/auth/magic-link/request', {
      email: 'learner@example.com',
    }));
    expect(linkResponse.status).toBe(200);
    await vi.waitFor(() => {
      expect(mockState.sent.some((message) => message.subject === 'Your Sadhan sign-in link')).toBe(true);
    });
    const token = linkToken('Your Sadhan sign-in link');

    const verifyResponse = await magicLinkVerify(request('/api/auth/magic-link/verify', { token }));
    expect(verifyResponse.status).toBe(200);
    const cookie = authCookie(verifyResponse);

    const session = await getAuthUser(new Request('https://sadhan.test/api/profile', {
      headers: { cookie: `sadhan_token=${cookie}` },
    }));
    expect(session?.email).toBe('learner@example.com');

    const replay = await magicLinkVerify(request('/api/auth/magic-link/verify', { token }));
    expect(replay.status).toBe(400);
  });

  it('never reveals whether an address has an account', async () => {
    const response = await magicLinkRequest(request('/api/auth/magic-link/request', {
      email: 'stranger@example.com',
    }));
    expect(response.status).toBe(200);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(mockState.sent).toHaveLength(0);
  });

  it('ignores the honeypot without sending anything', async () => {
    const response = await otpRequest(request('/api/auth/otp/request', {
      email: 'bot@example.com',
      website: 'http://spam.example',
    }));
    expect(response.status).toBe(200);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(mockState.sent).toHaveLength(0);
  });
});
