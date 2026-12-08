import type { ReactNode, SubmitEvent } from 'react';

import { readField } from '#src/form-action/readField.ts';
import { settleRequest } from '#src/form-action/settleRequest.ts';
import { useFormAction } from '#src/form-action/useFormAction.ts';

import {
  classifyRequestPasswordResetFailure,
  type RequestPasswordResetMessageOverrides,
  resolveRequestPasswordResetMessages,
} from './messages.ts';

/** The part of a Better Auth client that the hook calls. */
export interface BetterAuthRequestPasswordResetClient {
  requestPasswordReset(request: { email: string; redirectTo: string }): Promise<{
    error: { status: number; code?: string | undefined } | null;
  }>;
}

export interface UseBetterAuthRequestPasswordResetOptions {
  /**
   * The address of the app's page that sets the new password. The emailed link leads there with a `token` query
   * parameter, or with `error=INVALID_TOKEN` when the token is no longer valid.
   */
  redirectTo: string;
  /** Runs after the request succeeds. */
  onSuccess?: (() => void) | undefined;
  messages?: RequestPasswordResetMessageOverrides | undefined;
}

/** The props that `RequestPasswordResetForm` takes from the hook. */
export interface BetterAuthRequestPasswordResetProps {
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  error: ReactNode;
  isPending: boolean;
  isSent: boolean;
}

/**
 * Requests a password-reset link through a Better Auth client for the `email` field of the submitted form, and returns
 * the props that `RequestPasswordResetForm` needs to show the request's pending state, its failure message, and that
 * the link was sent.
 */
export function useBetterAuthRequestPasswordReset(
  client: BetterAuthRequestPasswordResetClient,
  options: UseBetterAuthRequestPasswordResetOptions,
): BetterAuthRequestPasswordResetProps {
  const { onSubmit, error, isPending, hasSucceeded } = useFormAction(
    (data) =>
      settleRequest(
        () => client.requestPasswordReset({ email: readField(data, 'email'), redirectTo: options.redirectTo }),
        classifyRequestPasswordResetFailure,
      ),
    { onSuccess: options.onSuccess, messages: resolveRequestPasswordResetMessages(options.messages) },
  );

  return { onSubmit, error, isPending, isSent: hasSucceeded };
}
