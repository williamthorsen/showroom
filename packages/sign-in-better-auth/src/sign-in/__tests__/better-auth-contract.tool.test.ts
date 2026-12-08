import { describe, expect, it } from 'vitest';

import { EMAIL, makeBetterAuthClient, PASSWORD } from '#src/test-utils/makeBetterAuthClient.ts';

import { classifySignInFailure } from '../messages.ts';

describe('Better Auth sign-in contract', () => {
  it('succeeds with the correct credentials', async () => {
    const { client } = await makeBetterAuthClient();

    const { error } = await client.signIn.email({ email: EMAIL, password: PASSWORD });

    expect(error).toBeNull();
  });

  it.each([
    { label: 'a wrong password', email: EMAIL, password: 'wrong-password-123' },
    { label: 'an unknown email', email: 'nobody@example.com', password: PASSWORD },
  ])('reports $label as 401 INVALID_EMAIL_OR_PASSWORD', async ({ email, password }) => {
    const { client } = await makeBetterAuthClient();

    const { error } = await client.signIn.email({ email, password });

    expect(error).toMatchObject({ status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' });
    expect(classifySignInFailure(error)).toBe('invalidCredentials');
  });

  it('reports an unverified email as 403 EMAIL_NOT_VERIFIED', async () => {
    const { client } = await makeBetterAuthClient({ requireEmailVerification: true });

    const { error } = await client.signIn.email({ email: EMAIL, password: PASSWORD });

    expect(error).toMatchObject({ status: 403, code: 'EMAIL_NOT_VERIFIED' });
    expect(classifySignInFailure(error)).toBe('emailNotVerified');
  });
});
