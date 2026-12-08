import type { ReactNode } from 'react';

/** The kinds of sign-in failure that get a message of their own. */
export type SignInFailure = 'invalidCredentials' | 'emailNotVerified' | 'rateLimited' | 'failed';

/** The message shown for each kind of sign-in failure. */
export type SignInMessages = Record<SignInFailure, ReactNode>;

/** Messages that replace the defaults; a kind left out or set to `undefined` keeps its default. */
export type SignInMessageOverrides = Partial<Record<SignInFailure, ReactNode | undefined>>;

export const DEFAULT_SIGN_IN_MESSAGES: SignInMessages = {
  invalidCredentials: 'The email or password is incorrect. Check both and try again.',
  emailNotVerified: 'This email address is not verified yet. Open the link in the verification email, then sign in.',
  rateLimited: 'Too many sign-in attempts. Wait a minute, then try again.',
  failed: 'Sign-in failed. Check the connection and try again.',
};

/**
 * Classifies the error that a Better Auth sign-in returned, or what the request threw, by the error's `code`, then by
 * its `status`. A known code wins over a conflicting status.
 */
export function classifySignInFailure(error: unknown): SignInFailure {
  if (typeof error !== 'object' || error === null) return 'failed';

  const byCode = 'code' in error && typeof error.code === 'string' ? FAILURE_BY_CODE.get(error.code) : undefined;
  if (byCode !== undefined) return byCode;

  const byStatus =
    'status' in error && typeof error.status === 'number' ? FAILURE_BY_STATUS.get(error.status) : undefined;
  return byStatus ?? 'failed';
}

/** Returns the default messages with each defined override in place of its default. */
export function resolveSignInMessages(overrides: SignInMessageOverrides = {}): SignInMessages {
  const messages = { ...DEFAULT_SIGN_IN_MESSAGES };
  for (const failure of SIGN_IN_FAILURES) {
    const override = overrides[failure];
    if (override !== undefined) messages[failure] = override;
  }
  return messages;
}

// region | Helpers

const FAILURE_BY_CODE: ReadonlyMap<string, SignInFailure> = new Map([
  ['EMAIL_NOT_VERIFIED', 'emailNotVerified'],
  ['INVALID_EMAIL_OR_PASSWORD', 'invalidCredentials'],
]);

const FAILURE_BY_STATUS: ReadonlyMap<number, SignInFailure> = new Map([
  [401, 'invalidCredentials'],
  [403, 'emailNotVerified'],
  [429, 'rateLimited'],
]);

const SIGN_IN_FAILURES: readonly SignInFailure[] = ['invalidCredentials', 'emailNotVerified', 'rateLimited', 'failed'];

// endregion | Helpers
