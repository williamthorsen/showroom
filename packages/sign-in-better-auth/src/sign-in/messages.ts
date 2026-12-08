import type { ReactNode } from 'react';

import { classifyFailure } from '#src/form-action/classifyFailure.ts';
import { resolveMessages } from '#src/form-action/resolveMessages.ts';

/** The kinds of sign-in failure that get a message of their own. */
export type SignInFailure = (typeof SIGN_IN_FAILURES)[number];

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
  return classifyFailure(error, FAILURE_BY_CODE, FAILURE_BY_STATUS);
}

/** Returns the default messages with each defined override in place of its default. */
export function resolveSignInMessages(overrides?: SignInMessageOverrides): SignInMessages {
  return resolveMessages(SIGN_IN_FAILURES, DEFAULT_SIGN_IN_MESSAGES, overrides);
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

const SIGN_IN_FAILURES = ['invalidCredentials', 'emailNotVerified', 'rateLimited', 'failed'] as const;

// endregion | Helpers
