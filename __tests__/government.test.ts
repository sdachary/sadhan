import { describe, it, expect } from 'vitest'
import { parseNCSResponse, parseRSSItem } from '@/lib/jobs/government'

describe('parseNCSResponse', () => {
  it('parses a single NCS job entry', () => {
    const data = {
      JobDetails: [{
        JobTitle: 'Software Developer',
        OrganizationName: 'Ministry of IT',
        City: 'Delhi',
        QualificationName: 'B.Tech',
        Vacancy: '10',
        ApplicationLink: 'https://ncs.gov.in/apply',
        PostedDate: '2026-01-15',
        LastDate: '2026-02-15',
      }],
    }
    const jobs = parseNCSResponse(data)
    expect(jobs).toHaveLength(1)
    expect(jobs[0].title).toBe('Software Developer')
    expect(jobs[0].organization).toBe('Ministry of IT')
    expect(jobs[0].location).toBe('Delhi')
    expect(jobs[0].qualification).toBe('B.Tech')
    expect(jobs[0].vacancy).toBe(10)
    expect(jobs[0].url).toBe('https://ncs.gov.in/apply')
    expect(jobs[0].posted_at).toBe('2026-01-15')
    expect(jobs[0].last_date).toBe('2026-02-15')
  })

  it('handles missing optional fields', () => {
    const data = {
      JobDetails: [{
        JobTitle: 'Clerk',
      }],
    }
    const jobs = parseNCSResponse(data)
    expect(jobs).toHaveLength(1)
    expect(jobs[0].organization).toBe('Government')
    expect(jobs[0].location).toBe('All India')
    expect(jobs[0].last_date).toBeUndefined()
    expect(jobs[0].qualification).toBeUndefined()
    expect(jobs[0].vacancy).toBeUndefined()
  })

  it('generates id from job title', () => {
    const data = {
      JobDetails: [{ JobTitle: 'Assistant Engineer' }],
    }
    const jobs = parseNCSResponse(data)
    expect(jobs[0].id).toBe('ncs-assistant-engineer')
  })

  it('handles empty JobDetails array', () => {
    const jobs = parseNCSResponse({ JobDetails: [] })
    expect(jobs).toHaveLength(0)
  })

  it('handles missing JobDetails', () => {
    const jobs = parseNCSResponse({})
    expect(jobs).toHaveLength(0)
  })

  it('uses PostName when JobTitle is missing', () => {
    const data = {
      JobDetails: [{ PostName: 'Field Officer' }],
    }
    const jobs = parseNCSResponse(data)
    expect(jobs[0].title).toBe('Field Officer')
    expect(jobs[0].id).toBe('ncs-field-officer')
  })

  it('includes vacancy count in description', () => {
    const data = {
      JobDetails: [{
        JobTitle: 'Teacher',
        QualificationName: 'B.Ed',
        Vacancy: '50',
      }],
    }
    const jobs = parseNCSResponse(data)
    expect(jobs[0].description).toContain('B.Ed')
    expect(jobs[0].description).toContain('50 vacancies')
  })
})

describe('parseRSSItem', () => {
  it('parses a basic RSS item', () => {
    const item = `
      <item>
        <title>UPSC Civil Services 2026</title>
        <link>https://upsc.gov.in/apply</link>
        <pubDate>Mon, 15 Jan 2026 10:00:00 GMT</pubDate>
      </item>
    `
    const job = parseRSSItem(item, 'UPSC')
    expect(job).not.toBeNull()
    expect(job!.title).toBe('UPSC Civil Services 2026')
    expect(job!.organization).toBe('UPSC')
    expect(job!.url).toBe('https://upsc.gov.in/apply')
    expect(job!.location).toBe('All India')
  })

  it('returns null for empty title', () => {
    const item = '<item><title></title></item>'
    expect(parseRSSItem(item, 'UPSC')).toBeNull()
  })

  it('parses CDATA-wrapped content', () => {
    const item = `
      <item>
        <title><![CDATA[SSC CHSL 2026 Notification]]></title>
        <link>https://ssc.gov.in/chsl</link>
        <pubDate>Wed, 20 Jan 2026 05:00:00 GMT</pubDate>
      </item>
    `
    const job = parseRSSItem(item, 'SSC')
    expect(job!.title).toBe('SSC CHSL 2026 Notification')
    expect(job!.organization).toBe('SSC')
  })

  it('generates deterministic id', () => {
    const item = '<item><title>Exam 2026</title><link>https://test.gov.in</link></item>'
    const job = parseRSSItem(item, 'UPSC')
    expect(job!.id).toContain('rss-upsc-exam-2026')
  })
})
