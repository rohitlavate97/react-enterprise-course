/**
 * The file name from a Content-Disposition header. RFC 6266: prefer
 * `filename*` (RFC 8187, UTF-8 and percent-encoded, for non-ASCII names such
 * as "विवरण.pdf") over plain `filename`. Anything with a path is reduced to
 * its last segment, because the name comes from a server.
 */
export function filenameFromDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const extended = /filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/.exec(header);
  const plain = /filename\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;]+))/.exec(header);
  let name: string | undefined;
  if (extended?.[1]) {
    try {
      name = decodeURIComponent(extended[1].trim());
    } catch {
      name = undefined;
    }
  }
  name ??= plain?.[1]?.replace(/\\(.)/g, '$1') ?? plain?.[2]?.trim();
  const safe = name?.split(/[/\\]/).pop()?.trim();
  return safe !== undefined && safe !== '' ? safe : fallback;
}

/**
 * Saves a Blob as a download: an object URL on a temporary <a download>.
 * The URL is revoked afterwards, or the Blob stays in memory until the page
 * unloads. (The File System Access API's showSaveFilePicker lets users choose
 * the folder, but only in Chromium browsers.)
 */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
