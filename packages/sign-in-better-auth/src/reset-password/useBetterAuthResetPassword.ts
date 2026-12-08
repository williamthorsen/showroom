import { type ReactNode, type SubmitEvent, useCallback } from 'react';

import { readField } from '#src/form-action/readField.ts';
import { settleRequest } from '#src/form-action/settleRequest.ts';
import { useFormAction } from '#src/form-action/useFormAction.ts';

import {
  classifyResetPasswordFailure,
  type ResetPasswordMessageOverrides,
  resolveResetPasswordMessages,
} from './messages.ts';

/** The part of a Better Auth client that the hook calls. */
export interface BetterAuthResetPasswordClient {
  resetPassword(request: { newPassword: string; token: string }): Promise<{
    error: { status: number; code?: string | undefined } | null;
  }>;
}

export interface UseBetterAuthResetPasswordOptions {
  /**
   * The `token` query parameter of the page that the emailed link opens, as the app's router reads it. A missing or
   * empty token shows the `invalidToken` message.
   */
  token: string | null | undefined;
  /** Runs after the new password is set, such as to navigate to the sign-in page. */
  onSuccess?: (() => void) | undefined;
  messages?: ResetPasswordMessageOverrides | undefined;
}

/** The props that `ResetPasswordForm` takes from the hook. */
export interface BetterAuthResetPasswordProps {
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  error: ReactNode;
  isPending: boolean;
}

/**
 * Sets a new password through a Better Auth client from the `newPassword` field of the submitted form and the reset
 * link's token, and returns the props that `ResetPasswordForm` needs to show the attempt's pending state and its
 * failure message.
 */
export function useBetterAuthResetPassword(
  client: BetterAuthResetPasswordClient,
  options: UseBetterAuthResetPasswordOptions,
): BetterAuthResetPasswordProps {
  const { token } = options;
  const messages = resolveResetPasswordMessages(options.messages);
  const action = useFormAction(
    (data) =>
      settleRequest(
        () => client.resetPassword({ newPassword: readField(data, 'newPassword'), token: token ?? '' }),
        classifyResetPasswordFailure,
      ),
    { onSuccess: options.onSuccess, messages },
  );

  const isTokenMissing = token === null || token === undefined || token === '';
  const { onSubmit: submit } = action;
  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      if (isTokenMissing) {
        event.preventDefault();
        return;
      }
      submit(event);
    },
    [isTokenMissing, submit],
  );

  return { onSubmit, error: isTokenMissing ? messages.invalidToken : action.error, isPending: action.isPending };
}
