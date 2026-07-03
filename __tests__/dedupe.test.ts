import { describe, it, expect } from 'vitest'
import { generateStringHash, generateJobHash } from '@/lib/jobs/dedupe'

describe('generateStringHash', () => {
  it('produces consistent hash for same input', () => {
    const a = generateStringHash('Software Engineer at Google')
    const b = generateStringHash('Software Engineer at Google')
    expect(a).toBe(b)
  })

  it('produces different hash for different input', () => {
    const a = generateStringHash('Software Engineer at Google')
    const b = generateStringHash('Product Manager at Google')
    expect(a).not.toBe(b)
  })

  it('is case-insensitive', () => {
    const a = generateStringHash('Hello World')
    const b = generateStringHash('hello world')
    expect(a).toBe(b)
  })

  it('trims whitespace', () => {
    const a = generateStringHash('  hello world  ')
    const b = generateStringHash('hello world')
    expect(a).toBe(b)
  })

  it('returns a string', () => {
    const hash = generateStringHash('test')
    expect(typeof hash).toBe('string')
  })

  it('handles empty string', () => {
    const hash = generateStringHash('')
    expect(typeof hash).toBe('string')
  })
})

describe('generateJobHash', () => {
  it('includes url, title, and company in hash', () => {
    const hash = generateJobHash({
      url: 'https://example.com/job',
      title: 'Frontend Developer',
      company: 'Acme Corp',
    })
    expect(typeof hash).toBe('string')
  })

  it('produces same hash for same job details', () => {
    const a = generateJobHash({
      url: 'https://example.com/job',
      title: 'Frontend Developer',
      company: 'Acme Corp',
    })
    const b = generateJobHash({
      url: 'https://example.com/job',
      title: 'Frontend Developer',
      company: 'Acme Corp',
    })
    expect(a).toBe(b)
  })

  it('handles missing url', () => {
    const hash = generateJobHash({
      title: 'Backend Developer',
      company: 'Beta Inc',
    })
    expect(typeof hash).toBe('string')
  })

  it('differs when url differs', () => {
    const a = generateJobHash({
      url: 'https://example.com/job/1',
      title: 'DevOps Engineer',
      company: 'Acme Corp',
    })
    const b = generateJobHash({
      url: 'https://example.com/job/2',
      title: 'DevOps Engineer',
      company: 'Acme Corp',
    })
    expect(a).not.toBe(b)
  })
})
