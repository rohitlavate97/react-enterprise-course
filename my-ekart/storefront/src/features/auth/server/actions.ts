'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { safeNextPath } from '@/features/auth/safe-redirect';
import { api, ApiError } from '@/shared/api/client';
import { loginResponseDto } from '@/shared/api/contract';
import { createSession, deleteSession } from './session';

export interface LoginState {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  email?: string;
}

const credentials = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = credentials.safeParse({
    email: String(formData.get('email') ?? '').trim(),
    password: formData.get('password'),
  });
  const email = String(formData.get('email') ?? '');
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    return {
      email,
      fieldErrors: {
        ...(errors.email?.[0] && { email: errors.email[0] }),
        ...(errors.password?.[0] && { password: errors.password[0] }),
      },
    };
  }
  try {
    const result = await api('/auth/login', loginResponseDto, {
      method: 'POST',
      body: parsed.data,
    });
    await createSession(
      {
        userId: result.user.id,
        fullName: result.user.fullName,
        email: result.user.email,
        accessToken: result.accessToken,
      },
      result.expiresIn,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // One message for both cases: do not reveal which emails have accounts.
      return { email, error: 'That email and password do not match.' };
    }
    throw error;
  }
  redirect(safeNextPath(formData.get('next')));
}

export async function logout() {
  await deleteSession();
  redirect('/');
}
