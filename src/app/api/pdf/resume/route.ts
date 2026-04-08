import { NextResponse } from 'next/server';
import { generateResumePDF, ResumeData } from '@/lib/pdf/generator';

export const runtime = 'edge';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.personal_info?.name || !body.personal_info?.email) {
      return NextResponse.json(
        { error: 'Missing required fields: name and email are required' },
        { status: 400 }
      );
    }

    const resumeData: ResumeData = {
      personal_info: body.personal_info,
      experience: body.experience || [],
      education: body.education || [],
      skills: body.skills || [],
      certifications: body.certifications || [],
    };

    const pdfBuffer = await generateResumePDF(resumeData);

    return new Response(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="resume.pdf"',
      },
    });
  } catch (error) {
    console.error('Resume PDF generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}
