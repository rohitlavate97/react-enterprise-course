import { sniffFile, type SniffedType } from '@/shared/files/sniff';

/**
 * 5 MB in DECIMAL bytes, as the label says. The first version used
 * 5 * 1024 * 1024 (5 MiB), which Intl's decimal "megabyte" displays as
 * "5.2 MB": the rule and the text disagreed (a Phase 15 finding).
 */
export const MAX_UPLOAD_BYTES = 5_000_000;

export type FileProblem = { code: 'empty' } | { code: 'tooLarge'; size: number } | { code: 'type' };

/** Checks size first (cheap), then reads 8 bytes to see what the file really is. */
export async function validateFile(
  file: File,
): Promise<{ ok: true; type: SniffedType } | { ok: false; problem: FileProblem }> {
  if (file.size === 0) return { ok: false, problem: { code: 'empty' } };
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, problem: { code: 'tooLarge', size: file.size } };
  }
  const type = await sniffFile(file);
  return type ? { ok: true, type } : { ok: false, problem: { code: 'type' } };
}
