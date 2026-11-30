import { describe, it, expect, vi, afterEach } from 'vitest'
import { sendEmail } from '@/lib/email/sendEmail'

const message = { to: 'person@example.com', subject: 'Verify', text: 'body' }

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('sendEmail', () => {
  it('does not report success in production when no provider is configured', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', '')
    vi.spyOn(console, 'error').mockImplementation(() => {})

    // Regression guard: a silent `true` here meant verification emails were
    // dropped on the floor in production while the caller thought they'd sent.
    expect(await sendEmail(message)).toBe(false)
  })

  it('still no-ops successfully in development', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('EMAIL_PROVIDER', '')
    vi.spyOn(console, 'log').mockImplementation(() => {})

    expect(await sendEmail(message)).toBe(true)
  })

  it('fails when resend is selected without an api key', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', '')
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(await sendEmail(message)).toBe(false)
  })
})
