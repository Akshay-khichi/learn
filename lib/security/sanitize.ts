// lib/security/sanitize.ts

// Strip HTML tags and control characters from user input
export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>/g, '')           // strip tags
    .replace(/[^\x20-\x7E\n\r\t\u00A0-\uFFFF]/g, '') // strip control chars
    .trim();
}

// Validate UUID format
export function isValidUUID(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

// Validate email
export function isValidEmail(email: unknown): email is string {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

// Clamp string length
export function clampString(s: string, max: number): string {
  return s.length > max ? s.slice(0, max) : s;
}

// Validate that a number is a positive integer within range
export function validateInt(val: unknown, min: number, max: number): number | null {
  const n = typeof val === 'number' ? val : parseInt(String(val), 10);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

// Safe JSON parse — returns null on failure
export function safeJsonParse<T>(raw: string): T | null {
  try { return JSON.parse(raw) as T; } catch { return null; }
}

// Verify a file's first bytes match the PDF magic number (%PDF-).
// `file.type` / Content-Type headers are client-supplied and can be spoofed;
// this checks the actual file bytes before they're processed or stored.
export function hasPdfMagicBytes(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 5) return false;
  const header = new Uint8Array(buffer.slice(0, 5));
  const expected = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  return expected.every((byte, i) => header[i] === byte);
}

// Cap object size before storing as JSONB — prevents oversized payloads
// (e.g. quiz answers, chat metadata) from bloating the database.
// Clamp a number to a finite, non-negative integer within bounds.
// Returns `fallback` if the input isn't a valid finite number.
export function clampNonNegativeInt(
  val: unknown,
  max: number,
  fallback = 0,
): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(Math.floor(n), max);
}
