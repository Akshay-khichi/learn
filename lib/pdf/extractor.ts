// lib/pdf/extractor.ts
// Server-side PDF text extraction using pdfjs-dist (Node.js, no canvas)

import type { ExtractedPDF, PDFChunk } from '@/types';

export async function extractTextFromPDF(buffer: ArrayBuffer): Promise<ExtractedPDF> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let pdfjs: any;
  try {
    pdfjs = await import('pdfjs-dist');
  } catch {
    throw new Error('pdfjs-dist failed to load. Ensure it is installed.');
  }

  // Disable worker — required for Node.js / Vercel serverless
  pdfjs.GlobalWorkerOptions.workerSrc = '';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let pdfDoc: any;
  try {
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
      disableFontFace: true,
    });
    pdfDoc = await loadingTask.promise;
  } catch (err) {
    throw new Error(
      `PDF parse failed: ${err instanceof Error ? err.message : 'unknown error'}. Ensure the file is a valid, text-based PDF.`
    );
  }

  const pageCount: number = pdfDoc.numPages;
  if (pageCount === 0) throw new Error('PDF has no pages.');
  if (pageCount > 200) throw new Error('PDF exceeds the 200-page limit.');

  const pageTexts: string[] = [];

  for (let i = 1; i <= pageCount; i++) {
    try {
      const page = await pdfDoc.getPage(i);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const textContent = await page.getTextContent({ includeMarkedContent: false });

      // Reconstruct lines using y-position heuristic
      let lastY: number | null = null;
      const lines: string[] = [];
      let currentLine = '';

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      for (const item of textContent.items as any[]) {
        if (!('str' in item) || typeof item.str !== 'string') continue;
        const y: number = item.transform[5];

        if (lastY !== null && Math.abs(y - lastY) > 5) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      pageTexts.push(lines.join('\n'));
    } catch {
      // Skip unreadable pages silently
      pageTexts.push('');
    }
  }

  const text = pageTexts
    .map((t, i) => `--- Page ${i + 1} ---\n${t}`)
    .join('\n\n')
    .replace(/\n{4,}/g, '\n\n')
    .replace(/ {3,}/g, ' ')
    .trim();

  if (!text || text.replace(/--- Page \d+ ---/g, '').trim().length < 50) {
    throw new Error(
      'Insufficient text extracted. The PDF may be scanned/image-based and requires OCR.'
    );
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return { text, pageCount, wordCount };
}

export function chunkText(
  text: string,
  maxChars = 48_000,
  overlapChars = 500,
): PDFChunk[] {
  if (text.length <= maxChars) {
    return [{ index: 0, text, startPage: 1, endPage: 1 }];
  }

  const chunks: PDFChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    let end = Math.min(start + maxChars, text.length);
    if (end < text.length) {
      const breakpoint = text.lastIndexOf('\n\n', end);
      if (breakpoint > start + maxChars / 2) end = breakpoint;
    }
    chunks.push({ index, text: text.slice(start, end), startPage: index + 1, endPage: index + 1 });
    start = end - overlapChars;
    index++;
    if (start >= text.length) break;
  }

  return chunks;
}

export function filenameToTitle(filename: string): string {
  return filename
    .replace(/\.(pdf|PDF)$/, '')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function estimateReadingTime(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 200));
}
