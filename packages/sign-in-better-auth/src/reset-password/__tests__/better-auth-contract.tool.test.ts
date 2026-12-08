import { describe, expect, it } from 'vitest';

import { BASE_URL, EMAIL, makeBetterAuthClient } from '#src/test-utils/makeBetterAuthClient.ts';

import { classifyResetPasswordFailure } from '../messages.ts';

const NEW_PASSWORD = 'new-horse-battery';

describe('Better Auth password-reset contract', () => {
  it('sets the new password with the emailed token, after which the new password signs in', async () => {
    const { client, token } = await makeClientWithResetToken();

    const { error } = await client.resetPassword({ newPassword: NEW_PASSWORD, token });

    expect(error).toBeNull();
    const signIn = await client.signIn.email({ email: EMAIL, password: NEW_PASSWORD });
    expect(signIn.error).toBeNull();
  });

  it('reports an unknown token as 400 INVALID_TOKEN', async () => {
    const { client } = await makeClientWithResetToken();

    const { error } = await client.resetPassword({ newPassword: NEW_PASSWORD, token: 'not-a-token' });

    expect(error).toMatchObject({ status: 400, code: 'INVALID_TOKEN' });
    expect(classifyResetPasswordFailure(error)).toBe('invalidToken');
  });

  it.each([
    { label: 'under 8 characters', newPassword: 'short', code: 'PASSWORD_TOO_SHORT', failure: 'passwordTooShort' },
    {
      label: 'over 128 characters',
      newPassword: 'x'.repeat(129),
      code: 'PASSWORD_TOO_LONG',
      failure: 'passwordTooLong',
    },
  ] as const)('reports a password $label as 400 $code', async ({ newPassword, code, failure }) => {
    const { client, token } = await makeClientWithResetToken();

    const { error } = await client.resetPassword({ newPassword, token });

    expect(error).toMatchObject({ status: 400, code });
    expect(classifyResetPasswordFailure(error)).toBe(failure);
  });
});

// region | Helpers

/** Starts a server, requests a reset link for the signed-up user, and returns the client and the emailed token. */
async function makeClientWithResetToken() {
  const { client, lastResetToken } = await makeBetterAuthClient({ resetPassword: true });
  await client.requestPasswordReset({ email: EMAIL, redirectTo: `${BASE_URL}/reset-password` });
  const token = lastResetToken();
  if (token === undefined) throw new Error('The server did not email a reset token.');
  return { client, token };
}

// endregion | Helpers
