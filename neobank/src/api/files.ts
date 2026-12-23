import { z } from 'zod';
import { apiClient } from '@/api/client';
import { ApiError, apiErrorFromResponse, parseBody, send } from '@/api/errors';
import type { components } from '@/api/schema';
import type { AccountId } from '@/domain/account';
import { filenameFromDisposition } from '@/shared/files/download';
import { uploadWithProgress, type UploadProgress } from '@/shared/files/upload';

export type DocumentType = components['schemas']['DocumentType'];

export const kycDocumentDto = z.object({
  id: z.string(),
  documentType: z.enum(['PROOF_OF_ADDRESS', 'PROOF_OF_IDENTITY']),
  fileName: z.string(),
  sizeBytes: z.number().int(),
  status: z.enum(['IN_REVIEW', 'ACCEPTED', 'REJECTED']),
  uploadedAt: z.iso.datetime(),
}) satisfies z.ZodType<components['schemas']['KycDocument']>;
export type KycDocument = z.infer<typeof kycDocumentDto>;

export async function uploadKycDocument(
  documentType: DocumentType,
  file: File,
  options: { onProgress?: (progress: UploadProgress) => void; signal?: AbortSignal },
): Promise<KycDocument> {
  const body = new FormData();
  body.append('documentType', documentType);
  body.append('file', file);
  const json = await uploadWithProgress(
    `${window.location.origin}/api/v1/kyc/documents`,
    body,
    options,
  );
  return parseBody(kycDocumentDto, json);
}

/** GET a statement as a Blob, with the server's file name. */
export async function downloadStatement(
  accountId: AccountId,
  month: string,
  signal?: AbortSignal,
): Promise<{ blob: Blob; fileName: string }> {
  let result;
  try {
    result = await apiClient.GET('/accounts/{accountId}/statements', {
      params: { path: { accountId }, query: { month } },
      parseAs: 'blob',
      ...(signal && { signal }),
    });
  } catch (cause) {
    throw new ApiError('network', 'Could not reach NeoBank. Check your connection.', 0, undefined, {
      cause,
    });
  }
  if (!result.response.ok || !result.data) {
    throw apiErrorFromResponse(result.response, result.error);
  }
  return {
    blob: result.data,
    fileName: filenameFromDisposition(
      result.response.headers.get('Content-Disposition'),
      `statement-${month}.pdf`,
    ),
  };
}

export const auditEventDto = z.object({
  id: z.string(),
  occurredAt: z.iso.datetime(),
  action: z.enum([
    'SIGNED_IN',
    'TRANSFER_CREATED',
    'DOCUMENT_UPLOADED',
    'STATEMENT_DOWNLOADED',
    'SETTINGS_CHANGED',
  ]),
  summary: z.string(),
  ipAddress: z.string(),
  device: z.string(),
  location: z.string().exactOptional(),
}) satisfies z.ZodType<components['schemas']['AuditEvent']>;
export type AuditEvent = z.infer<typeof auditEventDto>;
export type AuditAction = AuditEvent['action'];

const auditPageDto = z.object({
  items: z.array(auditEventDto),
  nextCursor: z.string().exactOptional(),
}) satisfies z.ZodType<components['schemas']['AuditPage']>;

export async function listAuditEvents(
  query: { cursor?: string | undefined; action?: AuditAction | undefined },
  signal?: AbortSignal,
): Promise<z.infer<typeof auditPageDto>> {
  const data = await send(
    apiClient.GET('/audit-events', {
      params: {
        query: {
          limit: 20,
          ...(query.cursor && { cursor: query.cursor }),
          ...(query.action && { action: query.action }),
        },
      },
      ...(signal && { signal }),
    }),
  );
  return parseBody(auditPageDto, data);
}
