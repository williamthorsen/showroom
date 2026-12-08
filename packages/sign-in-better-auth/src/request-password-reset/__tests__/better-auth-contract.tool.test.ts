import { describe, expect, it } from 'vitest';

import { BASE_URL, EMAIL, makeBetterAuthClient } from '#src/test-utils/makeBetterAuthClient.ts';

import { classifyRequestPasswordResetFailure } from '../messages.ts';

const REDIRECT_TO = `${BASE_URL}/reset-password`;

describe('Better Auth password-reset request contract', () => {
  it.each([
    { label: 'a known email', email: EMAIL },
    { label: 'an unknown email', email: 'nobody@example.com' },
  ])('succeeds for $label', async ({ email }) => {
    const { client } = await makeBetterAuthClient({ resetPassword: true });

    const { error } = await client.requestPasswordReset({ email, redirectTo: REDIRECT_TO });

    expect(error).toBeNull();
  });

  it('reports a server without sendResetPassword as 400 RESET_PASSWORD_DISABLED', async () => {
    const { client } = await makeBetterAuthClient();

    const { error } = await client.requestPasswordReset({ email: EMAIL, redirectTo: REDIRECT_TO });

    expect(error).toMatchObject({ status: 400, code: 'RESET_PASSWORD_DISABLED' });
    expect(classifyRequestPasswordResetFailure(error)).toBe('failed');
  });

  it('rejects a redirectTo on another origin', async () => {
    const { client } = await makeBetterAuthClient({ resetPassword: true });

    const { error } = await client.requestPasswordReset({
      email: EMAIL,
      redirectTo: 'https://elsewhere.example/reset-password',
    });

    expect(error).toMatchObject({ status: 403 });
    expect(classifyRequestPasswordResetFailure(error)).toBe('failed');
  });

  it('reports a fourth request within the window as 429', async () => {
    const { client } = await makeBetterAuthClient({ resetPassword: true, rateLimit: true });
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await client.requestPasswordReset({ email: EMAIL, redirectTo: REDIRECT_TO });
      expect(error).toBeNull();
    }

    const { error } = await client.requestPasswordReset({ email: EMAIL, redirectTo: REDIRECT_TO });

    expect(error).toMatchObject({ status: 429 });
    expect(classifyRequestPasswordResetFailure(error)).toBe('rateLimited');
  });
});
