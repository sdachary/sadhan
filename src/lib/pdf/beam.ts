import { getEnv } from '@/lib/config/env';

export interface PDFOptions {
  format?: 'A4' | 'Letter';
  margin?: number;
}

interface BeamPDFResponse {
  data?: {
    result?: ArrayBuffer;
  };
  error?: {
    message: string;
  };
}

const BEAM_API_URL = 'https://api.beam.cloud/v1/pdf';

export async function generatePDFWithBeam(
  html: string,
  options: PDFOptions = {}
): Promise<ArrayBuffer> {
  const env = getEnv();
  const { format = 'A4', margin = 20 } = options;

  try {
    const response = await fetch(BEAM_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.ephemeralCompute.beam.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: html,
        format,
        margin,
        options: {
          printBackground: true,
          preferCssPageSize: true,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Beam API error: ${response.status} ${errorText}`);
    }

    const data: BeamPDFResponse = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    if (!data.data?.result) {
      throw new Error('No PDF result returned from Beam API');
    }

    return data.data.result;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate PDF with Beam: ${error.message}`);
    }
    throw new Error('Failed to generate PDF with Beam: Unknown error');
  }
}
