export type SniffedType = 'application/pdf' | 'image/jpeg' | 'image/png';

const SIGNATURES: readonly { type: SniffedType; bytes: readonly number[] }[] = [
  { type: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] }, // "%PDF-"
  { type: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { type: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
];

/**
 * What a file IS, from its first bytes ("magic numbers"). The name and the
 * browser-reported `file.type` come from the extension and can be anything:
 * "invoice.pdf" may be an executable. The server repeats this check; the
 * client does it for fast feedback.
 */
export function sniffType(head: Uint8Array): SniffedType | null {
  return SIGNATURES.find(({ bytes }) => bytes.every((byte, i) => head[i] === byte))?.type ?? null;
}

export async function sniffFile(file: Blob): Promise<SniffedType | null> {
  return sniffType(new Uint8Array(await file.slice(0, 8).arrayBuffer()));
}
