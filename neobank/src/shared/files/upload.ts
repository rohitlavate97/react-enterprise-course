import { ApiError, apiErrorFromResponse } from '@/api/errors';

export interface UploadProgress {
  loaded: number;
  total: number;
}

/**
 * POSTs a FormData body with upload progress. fetch() reports DOWNLOAD
 * progress (by reading the response stream) but not UPLOAD progress, so
 * uploads still use XMLHttpRequest. Aborting with the signal cancels the
 * transfer. Resolves with the parsed JSON body of a 2xx response; other
 * statuses become ApiError (with Problem details), as in the rest of the API.
 */
export function uploadWithProgress(
  url: string,
  body: FormData,
  { onProgress, signal }: { onProgress?: (progress: UploadProgress) => void; signal?: AbortSignal },
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.responseType = 'text';
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress?.({ loaded: event.loaded, total: event.total });
    });
    xhr.addEventListener('load', () => {
      let json: unknown = null;
      try {
        json = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        // not JSON: leave null
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(json);
      else reject(apiErrorFromResponse(new Response(null, { status: xhr.status }), json));
    });
    xhr.addEventListener('error', () => {
      reject(new ApiError('network', 'Could not reach NeoBank. Check your connection.'));
    });
    xhr.addEventListener('abort', () => {
      reject(new DOMException('Upload cancelled', 'AbortError'));
    });
    signal?.addEventListener('abort', () => {
      xhr.abort();
    });
    xhr.send(body); // the browser sets the multipart Content-Type with its boundary
  });
}
