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
        return { data: matching.map((row) => ({ ...row })), error: null };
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
      if (result.data.length > 1) {
        return { data: null, error: { code: 'PGRST116', message: 'not unique' } };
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
import { POST as forgotPassword } from '@/app/api/auth/forgot-password/route';
import { POST as login } from '@/app/api/auth/login/route';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as resetPassword } from '@/app/api/auth/reset-password/route';
import { GET as verifyEmail } from '@/app/api/auth/verify-email/route';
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

function tokenFromEmail(subject: string): string {
  const message = mockState.sent.find((item) => item.subject === subject);
  if (!message) throw new Error(`No email sent with subject ${subject}`);
  const match = message.text.match(/[?&]token=([A-Za-z0-9_-]+)/);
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

describe('local auth', () => {
  it('registers, logs in, persists and revokes the session, and consumes auth tokens once', async () => {
    const registerResponse = await register(request('/api/auth/register', {
      email: 'learner@example.com',
      password: 'correct horse battery staple',
      name: 'Learner',
    }));
    expect(registerResponse.status).toBe(200);
    const registerCookie = authCookie(registerResponse);

    const loginResponse = await login(request('/api/auth/login', {
      email: 'learner@example.com',
      password: 'correct horse battery staple',
    }));
    expect(loginResponse.status).toBe(200);
    const loginCookie = authCookie(loginResponse);

    const session = await getAuthUser(new Request('https://sadhan.test/api/profile', {
      headers: { cookie: `sadhan_token=${loginCookie}` },
    }));
    expect(session?.id).toBeTruthy();
    expect(session?.email).toBe('learner@example.com');

    const logoutResponse = await authRoute(request('/api/auth', { action: 'signOut' }, {
      cookie: `sadhan_token=${loginCookie}`,
    }));
    expect(logoutResponse.status).toBe(200);
    const endedSession = await getAuthUser(new Request('https://sadhan.test/api/profile', {
      headers: { cookie: `sadhan_token=${loginCookie}` },
    }));
    expect(endedSession).toBeNull();

    await vi.waitFor(() => {
      expect(mockState.sent.some((message) => message.subject.includes('Verify your email'))).toBe(true);
    });
    const verificationToken = tokenFromEmail('Verify your email — Sadhan');
    const verified = await verifyEmail(new Request(`https://sadhan.test/api/auth/verify-email?token=${verificationToken}`));
    expect(verified.headers.get('location')).toContain('verified=1');
    const verifiedAgain = await verifyEmail(new Request(`https://sadhan.test/api/auth/verify-email?token=${verificationToken}`));
    expect(verifiedAgain.headers.get('location')).toContain('error=used');

    const forgotResponse = await forgotPassword(request('/api/auth/forgot-password', {
      email: 'learner@example.com',
    }));
    expect(forgotResponse.status).toBe(200);
    await vi.waitFor(() => {
      expect(mockState.sent.some((message) => message.subject === 'Reset your Sadhan password')).toBe(true);
    });
    const resetToken = tokenFromEmail('Reset your Sadhan password');
    const resetResponse = await resetPassword(request('/api/auth/reset-password', {
      newPassword: 'a new secure password',
    }, { authorization: `Bearer ${resetToken}` }));
    expect(resetResponse.status).toBe(200);
    const resetAgain = await resetPassword(request('/api/auth/reset-password', {
      newPassword: 'another password',
    }, { authorization: `Bearer ${resetToken}` }));
    expect(resetAgain.status).toBe(400);

    const loginAfterReset = await login(request('/api/auth/login', {
      email: 'learner@example.com',
      password: 'a new secure password',
    }));
    expect(loginAfterReset.status).toBe(200);
    expect(authCookie(loginAfterReset)).toBeTruthy();

    // A password reset revokes every session for the user, including the
    // independent session created during registration.
    expect(await getAuthUser(new Request('https://sadhan.test/api/profile', {
      headers: { cookie: `sadhan_token=${registerCookie}` },
    }))).toBeNull();
  });

  it('re-enrols a legacy profile through the reset magic link', async () => {
    mockState.tables.user_profiles = [{
      id: crypto.randomUUID(),
      email: 'legacy@example.com',
      name: 'Legacy User',
      email_verified: false,
    }];

    const forgotResponse = await forgotPassword(request('/api/auth/forgot-password', {
      email: 'legacy@example.com',
    }));
    expect(forgotResponse.status).toBe(200);
    const resetToken = tokenFromEmail('Reset your Sadhan password');
    const resetResponse = await resetPassword(request('/api/auth/reset-password', {
      newPassword: 'enrolled with magic link',
    }, { authorization: `Bearer ${resetToken}` }));
    expect(resetResponse.status).toBe(200);

    const loginResponse = await login(request('/api/auth/login', {
      email: 'legacy@example.com',
      password: 'enrolled with magic link',
    }));
    expect(loginResponse.status).toBe(200);
  });
});
