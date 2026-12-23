/**
 * A minimal, valid one-page PDF with lines of text, built by hand so the mock
 * needs no library. A real backend renders statements with a proper engine
 * (e.g. OpenPDF or iText with embedded fonts, so ₹ renders) and signs them.
 * The standard Helvetica font has no ₹ glyph, hence "INR" in this mock.
 *
 * Phase 15 finding: the first version wrote UTF-8 bytes, and the standard
 * fonts use WinAnsiEncoding, so "••••" printed as "¢¢¢¢" and en dashes
 * vanished. Text for the standard fonts must be in their encoding; anything
 * beyond it needs an embedded Unicode font.
 */
const REPLACEMENTS: Record<string, string> = {
  '•': '*',
  '–': '-',
  '—': '-',
  '₹': 'INR ',
  '’': "'",
};

export function toPdfText(text: string): string {
  // eslint-disable-next-line no-control-regex -- matches every non-ASCII code point
  return text.replace(/[^\u0000-\u007f]/gu, (c) => REPLACEMENTS[c] ?? '?');
}

export function makePdf(lines: readonly string[]): Uint8Array<ArrayBuffer> {
  const escape = (text: string) => toPdfText(text).replace(/[\\()]/g, (c) => `\\${c}`);
  const content = [
    'BT /F1 11 Tf 56 780 Td 16 TL',
    ...lines.map((line, i) => `${i === 0 ? '' : 'T* '}(${escape(line)}) Tj`),
    'ET',
  ].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${String(content.length)} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${String(i + 1)} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${String(objects.length + 1)}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${String(objects.length + 1)} /Root 1 0 R >>\nstartxref\n${String(xref)}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}
