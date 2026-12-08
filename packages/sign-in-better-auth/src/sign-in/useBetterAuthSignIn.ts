import type { ReactNode, SubmitEvent } from 'react';

import { readField } from '#src/form-action/readField.ts';
import { settleRequest } from '#src/form-action/settleRequest.ts';
import { useFormAction } from '#src/form-action/useFormAction.ts';

import { classifySignInFailure, resolveSignInMessages, type SignInMessageOverrides } from './messages.ts';

/** The part of a Better Auth client that the hook calls. */
export interface BetterAuthSignInClient {
  signIn: {
    email(credentials: { email: string; password: string }): Promise<{
      error: { status: number; code?: string | undefined } | null;
    }>;
  };
}

export interface UseBetterAuthSignInOptions {
  /** Runs after a successful sign-in, such as to navigate away from the form. */
  onSuccess?: (() => void) | undefined;
  messages?: SignInMessageOverrides | undefined;
}

/** The props that `SignInForm` takes from the hook. */
export interface BetterAuthSignInProps {
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  error: ReactNode;
  isPending: boolean;
}

/**
 * Signs in through a Better Auth client with the `email` and `password` fields of the submitted form, and returns the
 * props that `SignInForm` needs to show the attempt's pending state and its failure message.
 */
export function useBetterAuthSignIn(
  client: BetterAuthSignInClient,
  options: UseBetterAuthSignInOptions = {},
): BetterAuthSignInProps {
  const { onSubmit, error, isPending } = useFormAction(
    (data) =>
      settleRequest(
        () => client.signIn.email({ email: readField(data, 'email'), password: readField(data, 'password') }),
        classifySignInFailure,
      ),
    { onSuccess: options.onSuccess, messages: resolveSignInMessages(options.messages) },
  );

  return { onSubmit, error, isPending };
}
