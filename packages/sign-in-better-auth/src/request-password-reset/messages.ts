import type { ReactNode } from 'react';

import { classifyFailure } from '#src/form-action/classifyFailure.ts';
import { resolveMessages } from '#src/form-action/resolveMessages.ts';

/** The kinds of failure to request a reset link that get a message of their own. */
export type RequestPasswordResetFailure = (typeof REQUEST_PASSWORD_RESET_FAILURES)[number];

/** The message shown for each kind of failure to request a reset link. */
export type RequestPasswordResetMessages = Record<RequestPasswordResetFailure, ReactNode>;

/** Messages that replace the defaults; a kind left out or set to `undefined` keeps its default. */
export type RequestPasswordResetMessageOverrides = Partial<Record<RequestPasswordResetFailure, ReactNode | undefined>>;

export const DEFAULT_REQUEST_PASSWORD_RESET_MESSAGES: RequestPasswordResetMessages = {
  rateLimited: 'Too many reset requests. Wait a minute, then try again.',
  failed: 'The reset link could not be sent. Check the connection and try again.',
};

/**
 * Classifies the error that a Better Auth reset request returned, or what the request threw. Only a 429 status has a
 * kind of its own: Every other error, including a server without `sendResetPassword`, is `failed`.
 */
export function classifyRequestPasswordResetFailure(error: unknown): RequestPasswordResetFailure {
  return classifyFailure(error, FAILURE_BY_CODE, FAILURE_BY_STATUS);
}

/** Returns the default messages with each defined override in place of its default. */
export function resolveRequestPasswordResetMessages(
  overrides?: RequestPasswordResetMessageOverrides,
): RequestPasswordResetMessages {
  return resolveMessages(REQUEST_PASSWORD_RESET_FAILURES, DEFAULT_REQUEST_PASSWORD_RESET_MESSAGES, overrides);
}

// region | Helpers

const FAILURE_BY_CODE: ReadonlyMap<string, RequestPasswordResetFailure> = new Map();

const FAILURE_BY_STATUS: ReadonlyMap<number, RequestPasswordResetFailure> = new Map([[429, 'rateLimited']]);

const REQUEST_PASSWORD_RESET_FAILURES = ['rateLimited', 'failed'] as const;

// endregion | Helpers
