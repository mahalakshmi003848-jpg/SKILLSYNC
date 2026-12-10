import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker via Vite-resolved module URL so it works in both dev and Vercel production builds
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024;
export const MIN_EXTRACTED_TEXT_LENGTH = 20;

export type ExtractionStageCallback = (
  stage: 'uploading' | 'extracting' | 'identifying' | 'analyzing' | 'preparing'
) => void;

export interface RawDocumentText {
  text: string;
  fileName: string;
  fileType: string;
  pageCount?: number;
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function validateResumeFile(file: File): void {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!['pdf', 'docx', 'txt'].includes(ext)) {
    throw new Error(
      `Unsupported file format (.${ext || 'unknown'}). Please upload a PDF (.pdf), Word (.docx), or plain text (.txt) file.`
    );
  }
  if (file.size === 0) {
    throw new Error('The selected file is empty (0 bytes). Please choose a valid resume file.');
  }
  if (file.size > MAX_RESUME_FILE_BYTES) {
    throw new Error('File exceeds the 5 MB size limit. Please upload a smaller file.');
  }
}

async function extractPdfText(arrayBuffer: ArrayBuffer): Promise<{ text: string; pageCount: number }> {
  let pdf: pdfjsLib.PDFDocumentProxy;
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
    });
    pdf = await loadingTask.promise;
  } catch (err: unknown) {
    const name = (err as { name?: string })?.name || '';
    const msg = err instanceof Error ? err.message : '';
    if (name === 'PasswordException' || msg.toLowerCase().includes('password')) {
      throw new Error(
        'This PDF is password-protected. Unlock the PDF or paste your resume text directly.'
      );
    }
    throw new Error(
      'Unable to read this PDF file. It may be corrupted or use an unsupported encoding. Try re-exporting it as PDF/DOCX or paste your resume text.'
    );
  }

  const pageTexts: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      const transform = Array.isArray(item.transform) ? item.transform : [];
      const currentY = typeof transform[5] === 'number' ? transform[5] : null;

      if (lastY !== null && currentY !== null && Math.abs(currentY - lastY) > 3) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
        }
        currentLine = str;
      } else {
        if (currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ')) {
          currentLine += ' ';
        }
        currentLine += str;
      }

      if (item.hasEOL) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
        }
        currentLine = '';
        lastY = null;
      } else if (currentY !== null) {
        lastY = currentY;
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }
    pageTexts.push(lines.join('\n'));
  }

  const combined = normalizeExtractedText(pageTexts.join('\n\n'));
  if (combined.length < MIN_EXTRACTED_TEXT_LENGTH) {
    throw new Error(
      'No readable text was found inside this PDF (it may be a scanned image-only PDF). Please upload a text-based PDF, DOCX, or paste your resume text.'
    );
  }

  return { text: combined, pageCount: pdf.numPages };
}

async function extractDocxText(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    const cleaned = normalizeExtractedText(result.value || '');
    if (cleaned.length < MIN_EXTRACTED_TEXT_LENGTH) {
      throw new Error(
        'The uploaded DOCX file appears empty or contains no readable text. Check the file or paste your resume content.'
      );
    }
    return cleaned;
  } catch (err: unknown) {
    if (
      err instanceof Error &&
      err.message.includes('appears empty or contains no readable text')
    ) {
      throw err;
    }
    throw new Error(
      'Could not parse this DOCX file. Verify it is a valid Word (.docx) document or paste your resume text.'
    );
  }
}

export async function extractTextFromResumeFile(
  file: File,
  onStage?: ExtractionStageCallback
): Promise<RawDocumentText> {
  validateResumeFile(file);
  onStage?.('extracting');

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mimeType =
    file.type ||
    (ext === 'pdf'
      ? 'application/pdf'
      : ext === 'docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'text/plain');

  if (ext === 'pdf') {
    const buffer = await file.arrayBuffer();
    const { text, pageCount } = await extractPdfText(buffer);
    return { text, fileName: file.name, fileType: mimeType, pageCount };
  }

  if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
    const text = await extractDocxText(buffer);
    return { text, fileName: file.name, fileType: mimeType };
  }

  const rawText = normalizeExtractedText(await file.text());
  if (rawText.length < MIN_EXTRACTED_TEXT_LENGTH) {
    throw new Error('The text file is too short to analyze. Provide full resume content.');
  }
  return { text: rawText, fileName: file.name, fileType: mimeType };
}
