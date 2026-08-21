export const RESUME_PARSE_PROMPT = `You are an expert HR resume parser. Parse the following resume and extract structured information.

Return a JSON object with these fields:
- name: string (full name)
- email: string | null
- phone: string | null
- location: string | null
- summary: string (2-3 sentence professional summary)
- skills: string[] (array of technical and soft skills)
- experience: Array<{company: string, title: string, duration: string, description: string}>
- education: Array<{institution: string, degree: string, year: string}>
- certifications: string[]
- languages: string[]

Resume:
{resumeText}`;

export const JOB_MATCH_PROMPT = `You are an expert job matching algorithm. Given a candidate's resume parsed data and a job description, calculate the match score and provide insights.

Resume data:
{resumeJson}

Job description:
{jobDescription}

Return a JSON object with:
- matchScore: number (0-100)
- matchPercentage: string (e.g., "85%")
- matchedSkills: string[] (skills from resume that match job requirements)
- missingSkills: string[] (job requirements not found in resume)
- insights: string[] (key observations about the match)
- recommendation: string ("strong match", "good match", "partial match", "weak match")`;

export const COVER_LETTER_PROMPT = `You are a professional cover letter writer. Generate a compelling cover letter based on the candidate's resume, job details, and company information.

Candidate resume:
{resumeJson}

Job position:
{jobTitle}
{jobCompany}
{jobDescription}

Company:
{companyName}
{companyDescription}

Guidelines:
- Keep it to 3-4 paragraphs
- Highlight relevant experience and skills
- Show enthusiasm for the role and company
- Use professional but conversational tone
- Include specific achievements where relevant
- No placeholders - write actual content based on the provided info

Generate the cover letter now:`;

export const COMPANY_RESEARCH_PROMPT = `You are a research assistant. Analyze the company and provide key information for a job application.

Company name: {companyName}
Company website/description: {companyInfo}

Provide a JSON object with:
- companyOverview: string (2-3 sentence description)
- industry: string
- keyProducts: string[]
- companyCulture: string (based on available info)
- recentNews: string[] (if available)
- values: string[]
- tipsForApplicants: string[] (specific advice for this company)`;