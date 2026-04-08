import { getResumePrintTemplate, getCoverLetterPrintTemplate, ResumeData, CoverLetterData } from './browser-print';
import { generatePDFWithBeam, PDFOptions } from './beam';

export type { ResumeData, CoverLetterData };

export async function generateResumePDF(data: ResumeData): Promise<ArrayBuffer> {
  const html = getResumePrintTemplate(data);
  return generatePDFWithBeam(html);
}

export async function generateCoverLetterPDF(data: CoverLetterData): Promise<ArrayBuffer> {
  const html = getCoverLetterPrintTemplate(data);
  return generatePDFWithBeam(html);
}

export async function generateResumePDFWithOptions(data: ResumeData, options: PDFOptions): Promise<ArrayBuffer> {
  const html = getResumePrintTemplate(data);
  return generatePDFWithBeam(html, options);
}

export async function generateCoverLetterPDFWithOptions(data: CoverLetterData, options: PDFOptions): Promise<ArrayBuffer> {
  const html = getCoverLetterPrintTemplate(data);
  return generatePDFWithBeam(html, options);
}
