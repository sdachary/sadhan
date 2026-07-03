import { describe, it, expect } from 'vitest'
import { calculateMatch, fuzzyMatch, calculateLocationMatch, calculateExperienceMatch } from '@/lib/jobs/matcher'

describe('fuzzyMatch', () => {
  it('exact match returns true', () => {
    expect(fuzzyMatch('JavaScript', 'JavaScript')).toBe(true)
  })

  it('case-insensitive match returns true', () => {
    expect(fuzzyMatch('javascript', 'JavaScript')).toBe(true)
  })

  it('substring match returns true', () => {
    expect(fuzzyMatch('TypeScript', 'Script')).toBe(true)
  })

  it('similar strings with typos match above threshold', () => {
    expect(fuzzyMatch('JavaScript', 'JaveScript')).toBe(true)
  })

  it('dissimilar strings return false', () => {
    expect(fuzzyMatch('Python', 'Cooking')).toBe(false)
  })

  it('empty strings match', () => {
    expect(fuzzyMatch('', '')).toBe(true)
  })
})

describe('calculateLocationMatch', () => {
  it('exact location match returns 100', () => {
    expect(calculateLocationMatch('Bangalore', 'Bangalore')).toBe(100)
  })

  it('remote job with remote preference returns 90', () => {
    expect(calculateLocationMatch('Bangalore', 'Remote')).toBe(90)
  })

  it('remote job with "work from home" returns 90', () => {
    expect(calculateLocationMatch('Bangalore', 'Work from home')).toBe(90)
  })

  it('partial match returns 80', () => {
    expect(calculateLocationMatch('New Delhi', 'Delhi')).toBe(80)
  })

  it('returns 50 when both empty', () => {
    expect(calculateLocationMatch('', '')).toBe(50)
  })

  it('returns 30 for completely different locations', () => {
    expect(calculateLocationMatch('Mumbai', 'Chicago')).toBe(30)
  })
})

describe('calculateExperienceMatch', () => {
  it('profile level higher than job returns 100', () => {
    expect(calculateExperienceMatch('senior', 'mid')).toBe(100)
  })

  it('same level returns 90', () => {
    expect(calculateExperienceMatch('mid', 'mid')).toBe(90)
  })

  it('one level above returns 70', () => {
    expect(calculateExperienceMatch('mid', 'senior')).toBe(70)
  })

  it('two levels above returns 40', () => {
    expect(calculateExperienceMatch('entry', 'mid')).toBe(40)
  })

  it('three levels above returns 20', () => {
    expect(calculateExperienceMatch('entry', 'senior')).toBe(20)
  })

  it('three+ levels above returns 20', () => {
    expect(calculateExperienceMatch('intern', 'lead')).toBe(20)
  })

  it('returns 50 when profile level is empty', () => {
    expect(calculateExperienceMatch('', 'mid')).toBe(50)
  })

  it('returns 50 when job level is empty', () => {
    expect(calculateExperienceMatch('mid', '')).toBe(50)
  })
})

describe('calculateMatch', () => {
  const profile = {
    skills: ['JavaScript', 'React', 'TypeScript', 'Node.js'],
    preferredRoles: ['Frontend Developer', 'Full Stack Developer'],
    preferredLocation: 'Bangalore',
    companyTypes: ['Product', 'Startup'],
    experienceLevel: 'mid',
    sectors: ['Technology', 'Finance'],
  }

  it('returns high score for perfect match', () => {
    const result = calculateMatch(profile, {
      title: 'Frontend Developer',
      description: 'React and TypeScript development',
      requiredSkills: ['JavaScript', 'React', 'TypeScript'],
      location: 'Bangalore',
      companyType: 'Product',
      experienceLevel: 'mid',
      sector: 'Technology',
    })
    expect(result.overallScore).toBeGreaterThanOrEqual(80)
    expect(result.recommendation).toBe('Strong Apply')
  })

  it('returns low score for no match', () => {
    const badProfile = {
      skills: ['Cobol', 'Fortran'],
      preferredRoles: ['Mainframe Developer'],
      preferredLocation: 'Moscow',
      companyTypes: ['Government'],
      experienceLevel: 'entry',
      sectors: ['Defense'],
    }
    const result = calculateMatch(badProfile, {
      title: 'Barista',
      description: 'Coffee making',
      requiredSkills: ['Latte Art', 'Espresso', 'Customer Service'],
      location: 'Paris',
      companyType: 'Cafe',
      experienceLevel: 'senior',
      sector: 'Hospitality',
    })
    expect(result.overallScore).toBeLessThan(40)
    expect(result.recommendation).toBe('Low Match')
  })

  it('identifies matching and missing skills', () => {
    const result = calculateMatch(profile, {
      title: 'React Developer',
      description: '',
      requiredSkills: ['React', 'TypeScript', 'GraphQL', 'Docker'],
      location: 'Bangalore',
      companyType: 'Startup',
      experienceLevel: 'mid',
      sector: 'Technology',
    })
    expect(result.matchingSkills).toContain('React')
    expect(result.matchingSkills).toContain('TypeScript')
    expect(result.missingSkills).toContain('GraphQL')
    expect(result.missingSkills).toContain('Docker')
  })

  it('generates strengths for good matches', () => {
    const result = calculateMatch(profile, {
      title: 'Full Stack Developer',
      description: '',
      requiredSkills: ['JavaScript', 'React'],
      location: 'Bangalore',
      companyType: 'Product',
      experienceLevel: 'mid',
      sector: 'Technology',
    })
    expect(result.strengths.length).toBeGreaterThanOrEqual(3)
  })

  it('generates gaps for poor matches', () => {
    const result = calculateMatch(profile, {
      title: 'Data Scientist',
      description: '',
      requiredSkills: ['Python', 'R', 'Machine Learning', 'TensorFlow'],
      location: 'Mumbai',
      companyType: 'Banking',
      experienceLevel: 'senior',
      sector: 'Finance',
    })
    expect(result.gaps.length).toBeGreaterThanOrEqual(1)
  })

  it('handles profile with no skills', () => {
    const emptyProfile = {
      skills: [],
      preferredRoles: [],
      preferredLocation: '',
      companyTypes: [],
      experienceLevel: '',
      sectors: [],
    }
    const result = calculateMatch(emptyProfile, {
      title: 'Engineer',
      description: '',
      requiredSkills: [],
      location: '',
      companyType: 'Any',
      experienceLevel: 'mid',
      sector: 'Tech',
    })
    expect(result.overallScore).toBeGreaterThanOrEqual(0)
    expect(typeof result.recommendation).toBe('string')
  })
})
