import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { createAuthClient } from 'better-auth/react';

export const BASE_URL = 'http://localhost:3000';
export const EMAIL = 'ada@example.com';
export const PASSWORD = 'correct-horse-battery';

/** A client made by Better Auth's `createAuthClient` without plugins. */
export type AuthClient = ReturnType<typeof createAuthClient>;

export interface BetterAuthClientOptions {
  requireEmailVerification?: boolean | undefined;
  /** Enables password reset with a `sendResetPassword` that stores the emailed token for `lastResetToken`. */
  resetPassword?: boolean | undefined;
  /** Enables Better Auth's rate limiter, which is off outside production by default. */
  rateLimit?: boolean | undefined;
}

/**
 * Starts an in-memory Better Auth server with one signed-up user, and returns a client wired to it with a reader of the
 * last emailed reset token.
 */
export async function makeBetterAuthClient({
  requireEmailVerification = false,
  resetPassword = false,
  rateLimit = false,
}: BetterAuthClientOptions = {}): Promise<{ client: AuthClient; lastResetToken: () => string | undefined }> {
  let resetToken: string | undefined;
  const auth = betterAuth({
    baseURL: BASE_URL,
    secret: 'test-secret-that-is-at-least-32-characters-long',
    database: memoryAdapter({ user: [], session: [], account: [], verification: [] }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification,
      ...(resetPassword && {
        sendResetPassword: ({ token }: { token: string }) => {
          resetToken = token;
          return Promise.resolve();
        },
      }),
    },
    rateLimit: { enabled: rateLimit, storage: 'memory' },
    // Run the origin check, which Better Auth skips by default under a test runner.
    advanced: { disableOriginCheck: false },
    logger: { disabled: true },
  });
  await auth.api.signUpEmail({ body: { email: EMAIL, password: PASSWORD, name: 'Ada' } });

  const client = createAuthClient({
    baseURL: BASE_URL,
    fetchOptions: { customFetchImpl: (input, init) => auth.handler(new Request(input, init)) },
  });

  return { client, lastResetToken: () => resetToken };
}
