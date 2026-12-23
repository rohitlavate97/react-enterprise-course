import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/api/errors';
import { validateFile } from '@/features/kyc/validateFile';
import { filenameFromDisposition } from '@/shared/files/download';
import { sniffType } from '@/shared/files/sniff';
import { uploadWithProgress } from '@/shared/files/upload';

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
const EXE = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]); // "MZ"

describe('file type sniffing', () => {
  it('reads the bytes, not the name', async () => {
    expect(sniffType(PDF)).toBe('application/pdf');
    expect(sniffType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffType(EXE)).toBeNull();
    const disguised = new File([EXE], 'invoice.pdf', { type: 'application/pdf' });
    expect(await validateFile(disguised)).toEqual({ ok: false, problem: { code: 'type' } });
  });

  it('checks emptiness and size before reading', async () => {
    expect(await validateFile(new File([], 'a.pdf'))).toEqual({
      ok: false,
      problem: { code: 'empty' },
    });
    const big = new File([PDF, new Uint8Array(5_000_000)], 'big.pdf');
    expect(await validateFile(big)).toEqual({
      ok: false,
      problem: { code: 'tooLarge', size: 5_000_008 },
    });
    expect(await validateFile(new File([PDF], 'ok.pdf'))).toEqual({
      ok: true,
      type: 'application/pdf',
    });
  });
});

describe('filenameFromDisposition', () => {
  it('prefers filename*, decodes it, and strips paths', () => {
    expect(
      filenameFromDisposition(
        `attachment; filename="statement.pdf"; filename*=UTF-8''%E0%A4%B5%E0%A4%BF%E0%A4%B5%E0%A4%B0%E0%A4%A3.pdf`,
        'x',
      ),
    ).toBe('विवरण.pdf');
    expect(filenameFromDisposition('attachment; filename="a \\"b\\".pdf"', 'x')).toBe('a "b".pdf');
    expect(filenameFromDisposition('attachment; filename=../../etc/passwd', 'x')).toBe('passwd');
    expect(filenameFromDisposition(null, 'fallback.pdf')).toBe('fallback.pdf');
  });
});

/** A scripted XMLHttpRequest: lets the test drive upload progress and the response. */
class FakeXhr extends EventTarget {
  static last: FakeXhr | undefined;
  upload = new EventTarget();
  status = 0;
  responseText = '';
  responseType = '';
  constructor() {
    super();
    FakeXhr.last = this;
  }
  open = () => undefined;
  send = () => undefined;
  abort() {
    this.dispatchEvent(new Event('abort'));
  }
  progress(loaded: number, total: number) {
    this.upload.dispatchEvent(
      new ProgressEvent('progress', { lengthComputable: true, loaded, total }),
    );
  }
  respond(status: number, body: object) {
    this.status = status;
    this.responseText = JSON.stringify(body);
    this.dispatchEvent(new Event('load'));
  }
}

describe('uploadWithProgress', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports progress and resolves with the JSON body', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeXhr);
    const seen: number[] = [];
    const promise = uploadWithProgress('/upload', new FormData(), {
      onProgress: ({ loaded, total }) => seen.push(Math.round((loaded / total) * 100)),
    });
    FakeXhr.last?.progress(250, 1000);
    FakeXhr.last?.progress(1000, 1000);
    FakeXhr.last?.respond(201, { id: 'kyc-1' });
    await expect(promise).resolves.toEqual({ id: 'kyc-1' });
    expect(seen).toEqual([25, 100]);
  });

  it('turns Problem responses into ApiError and abort into AbortError', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeXhr);
    const failing = uploadWithProgress('/upload', new FormData(), {});
    FakeXhr.last?.respond(413, {
      title: 'Too large',
      status: 413,
      detail: 'Files can be at most 5 MB.',
      code: 'FILE_TOO_LARGE',
    });
    await expect(failing).rejects.toMatchObject({ status: 413, code: 'FILE_TOO_LARGE' });
    await expect(failing).rejects.toBeInstanceOf(ApiError);

    const controller = new AbortController();
    const cancelled = uploadWithProgress('/upload', new FormData(), { signal: controller.signal });
    controller.abort();
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
  });
});
