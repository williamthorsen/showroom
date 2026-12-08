import type { ReactNode } from 'react';

import { classifyFailure } from '#src/form-action/classifyFailure.ts';
import { resolveMessages } from '#src/form-action/resolveMessages.ts';

/** The kinds of failure to set a new password that get a message of their own. */
export type ResetPasswordFailure = (typeof RESET_PASSWORD_FAILURES)[number];

/** The message shown for each kind of failure to set a new password. */
export type ResetPasswordMessages = Record<ResetPasswordFailure, ReactNode>;

/** Messages that replace the defaults; a kind left out or set to `undefined` keeps its default. */
export type ResetPasswordMessageOverrides = Partial<Record<ResetPasswordFailure, ReactNode | undefined>>;

export const DEFAULT_RESET_PASSWORD_MESSAGES: ResetPasswordMessages = {
  invalidToken: 'This reset link is invalid or has expired. Request a new link.',
  passwordTooShort: 'The new password is too short. Choose a longer one.',
  passwordTooLong: 'The new password is too long. Choose a shorter one.',
  rateLimited: 'Too many attempts. Wait a minute, then try again.',
  failed: 'The password could not be set. Check the connection and try again.',
};

/**
 * Classifies the error that a Better Auth password reset returned, or what the request threw, by the error's `code`,
 * then by its `status`. Every reset error that has a code of its own arrives with status 400, so 400 has no kind.
 */
export function classifyResetPasswordFailure(error: unknown): ResetPasswordFailure {
  return classifyFailure(error, FAILURE_BY_CODE, FAILURE_BY_STATUS);
}

/** Returns the default messages with each defined override in place of its default. */
export function resolveResetPasswordMessages(overrides?: ResetPasswordMessageOverrides): ResetPasswordMessages {
  return resolveMessages(RESET_PASSWORD_FAILURES, DEFAULT_RESET_PASSWORD_MESSAGES, overrides);
}

// region | Helpers

const FAILURE_BY_CODE: ReadonlyMap<string, ResetPasswordFailure> = new Map([
  ['INVALID_TOKEN', 'invalidToken'],
  ['PASSWORD_TOO_LONG', 'passwordTooLong'],
  ['PASSWORD_TOO_SHORT', 'passwordTooShort'],
]);

const FAILURE_BY_STATUS: ReadonlyMap<number, ResetPasswordFailure> = new Map([[429, 'rateLimited']]);

const RESET_PASSWORD_FAILURES = [
  'invalidToken',
  'passwordTooShort',
  'passwordTooLong',
  'rateLimited',
  'failed',
] as const;

// endregion | Helpers
