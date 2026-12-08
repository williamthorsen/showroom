import { type ReactNode, type SubmitEvent, useCallback, useLayoutEffect, useRef, useState } from 'react';

import {
  classifySignInFailure,
  resolveSignInMessages,
  type SignInFailure,
  type SignInMessageOverrides,
} from './messages.ts';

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
  const [error, setError] = useState<ReactNode>(undefined);
  const [isPending, setIsPending] = useState(false);

  // Read the latest options when an attempt settles, so that inline options do not change `onSubmit`.
  const optionsRef = useRef(options);
  useLayoutEffect(() => {
    optionsRef.current = options;
  });

  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      setError(undefined);
      setIsPending(true);

      void (async () => {
        const failure = await requestSignIn(client, readField(data, 'email'), readField(data, 'password'));
        setIsPending(false);
        const { messages, onSuccess } = optionsRef.current;
        if (failure === undefined) {
          onSuccess?.();
          return;
        }
        setError(resolveSignInMessages(messages)[failure]);
      })();
    },
    [client],
  );

  return { onSubmit, error, isPending };
}

// region | Helpers

/** Reads a text field of the form, treating a missing or file value as empty. */
function readField(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

/** Calls the client and resolves to the kind of failure, or to `undefined` when the sign-in succeeds. */
async function requestSignIn(
  client: BetterAuthSignInClient,
  email: string,
  password: string,
): Promise<SignInFailure | undefined> {
  try {
    const { error } = await client.signIn.email({ email, password });
    return error === null ? undefined : classifySignInFailure(error);
  } catch (error) {
    return classifySignInFailure(error);
  }
}

// endregion | Helpers
