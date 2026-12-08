import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { createAuthClient } from 'better-auth/react';
import { describe, expect, it } from 'vitest';

import { classifySignInFailure } from '../messages.ts';

const BASE_URL = 'http://localhost:3000';
const EMAIL = 'ada@example.com';
const PASSWORD = 'correct-horse-battery';

describe('Better Auth sign-in contract', () => {
  it('succeeds with the correct credentials', async () => {
    const client = await makeClientWithUser({ requireEmailVerification: false });

    const { error } = await client.signIn.email({ email: EMAIL, password: PASSWORD });

    expect(error).toBeNull();
  });

  it.each([
    { label: 'a wrong password', email: EMAIL, password: 'wrong-password-123' },
    { label: 'an unknown email', email: 'nobody@example.com', password: PASSWORD },
  ])('reports $label as 401 INVALID_EMAIL_OR_PASSWORD', async ({ email, password }) => {
    const client = await makeClientWithUser({ requireEmailVerification: false });

    const { error } = await client.signIn.email({ email, password });

    expect(error).toMatchObject({ status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' });
    expect(classifySignInFailure(error)).toBe('invalidCredentials');
  });

  it('reports an unverified email as 403 EMAIL_NOT_VERIFIED', async () => {
    const client = await makeClientWithUser({ requireEmailVerification: true });

    const { error } = await client.signIn.email({ email: EMAIL, password: PASSWORD });

    expect(error).toMatchObject({ status: 403, code: 'EMAIL_NOT_VERIFIED' });
    expect(classifySignInFailure(error)).toBe('emailNotVerified');
  });
});

// region | Helpers

/** Starts an in-memory Better Auth server with one signed-up user, and returns a client wired to it. */
async function makeClientWithUser({ requireEmailVerification }: { requireEmailVerification: boolean }) {
  const auth = betterAuth({
    baseURL: BASE_URL,
    secret: 'test-secret-that-is-at-least-32-characters-long',
    database: memoryAdapter({ user: [], session: [], account: [], verification: [] }),
    emailAndPassword: { enabled: true, requireEmailVerification },
    logger: { disabled: true },
  });
  await auth.api.signUpEmail({ body: { email: EMAIL, password: PASSWORD, name: 'Ada' } });

  return createAuthClient({
    baseURL: BASE_URL,
    fetchOptions: { customFetchImpl: (input, init) => auth.handler(new Request(input, init)) },
  });
}

// endregion | Helpers
