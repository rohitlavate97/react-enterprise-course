import { apiClient } from '@/api/client';
import { parseBody, send } from '@/api/errors';
import { toBeneficiary, toInsights } from '@/api/mappers';
import { beneficiaryDto, insightsDto } from '@/api/schemas';
import type { AccountId } from '@/domain/account';
import type { Beneficiary } from '@/domain/beneficiary';
import type { AccountInsights } from '@/domain/insights';
import { z } from 'zod';

export async function getInsights(
  accountId: AccountId,
  months = 6,
  signal?: AbortSignal,
): Promise<AccountInsights> {
  const data = await send(
    apiClient.GET('/accounts/{accountId}/insights', {
      params: { path: { accountId }, query: { months } },
      ...(signal && { signal }),
    }),
  );
  return toInsights(parseBody(insightsDto, data));
}

export async function listBeneficiaries(signal?: AbortSignal): Promise<Beneficiary[]> {
  const data = await send(apiClient.GET('/beneficiaries', { ...(signal && { signal }) }));
  return parseBody(z.array(beneficiaryDto), data).map(toBeneficiary);
}
