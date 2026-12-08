import { type ReactNode, type SubmitEvent, useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface FormActionOptions<K extends string> {
  /** Runs after a successful attempt. */
  onSuccess?: (() => void) | undefined;
  /** The message shown for each kind of failure. */
  messages: Record<K, ReactNode>;
}

export interface FormAction {
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  error: ReactNode;
  isPending: boolean;
  /** Whether an attempt has succeeded since the component mounted. */
  hasSucceeded: boolean;
}

/**
 * Runs an attempt with the submitted form's data, and tracks its pending state, its failure message, and whether it
 * has succeeded.
 */
export function useFormAction<K extends string>(
  attempt: (data: FormData) => Promise<K | undefined>,
  options: FormActionOptions<K>,
): FormAction {
  const [error, setError] = useState<ReactNode>(undefined);
  const [isPending, setIsPending] = useState(false);
  const [hasSucceeded, setHasSucceeded] = useState(false);

  // Read the latest attempt and options when a submit happens and when it settles, so that inline values do not change
  // `onSubmit`.
  const latestRef = useRef({ attempt, options });
  useLayoutEffect(() => {
    latestRef.current = { attempt, options };
  });

  const onSubmit = useCallback((event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(undefined);
    setIsPending(true);

    void (async () => {
      const failure = await latestRef.current.attempt(data);
      setIsPending(false);
      const { messages, onSuccess } = latestRef.current.options;
      if (failure === undefined) {
        setHasSucceeded(true);
        onSuccess?.();
        return;
      }
      setError(messages[failure]);
    })();
  }, []);

  return { onSubmit, error, isPending, hasSucceeded };
}
