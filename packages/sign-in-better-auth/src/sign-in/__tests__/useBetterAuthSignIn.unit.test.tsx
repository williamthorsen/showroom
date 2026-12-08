import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { SignInForm } from '@williamthorsen/sign-in-react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_SIGN_IN_MESSAGES } from '../messages.ts';
import {
  type BetterAuthSignInClient,
  useBetterAuthSignIn,
  type UseBetterAuthSignInOptions,
} from '../useBetterAuthSignIn.ts';

afterEach(cleanup);

describe(useBetterAuthSignIn, () => {
  it('signs in with the typed email and password, then calls onSuccess once', async () => {
    const { client, signInEmail } = makeClient();
    const onSuccess = vi.fn();
    render(<Harness client={client} options={{ onSuccess }} />);

    await submitCredentials();

    expect(signInEmail).toHaveBeenCalledExactlyOnceWith({ email: 'ada@example.com', password: 'secret' });
    expect(onSuccess).toHaveBeenCalledOnce();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the pending label while the request runs', async () => {
    const pending = Promise.withResolvers<{ error: null }>();
    const { client } = makeClient(() => pending.promise);
    render(<Harness client={client} />);

    await submitCredentials();

    expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDefined();

    pending.resolve({ error: null });

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeDefined();
  });

  it.each([
    { error: { status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' }, failure: 'invalidCredentials' },
    { error: { status: 403, code: 'EMAIL_NOT_VERIFIED' }, failure: 'emailNotVerified' },
    { error: { status: 429 }, failure: 'rateLimited' },
    { error: { status: 500 }, failure: 'failed' },
  ] as const)('shows the $failure message, keeps the email, and skips onSuccess', async ({ error, failure }) => {
    const { client } = makeClient(() => Promise.resolve({ error }));
    const onSuccess = vi.fn();
    render(<Harness client={client} options={{ onSuccess }} />);

    await submitCredentials();

    expect((await screen.findByRole('alert')).textContent).toBe(DEFAULT_SIGN_IN_MESSAGES[failure]);
    expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('ada@example.com');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('shows the failed message when the request rejects', async () => {
    const { client } = makeClient(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<Harness client={client} />);

    await submitCredentials();

    expect((await screen.findByRole('alert')).textContent).toBe(DEFAULT_SIGN_IN_MESSAGES.failed);
  });

  it('shows an overriding message in place of the default', async () => {
    const { client } = makeClient(() => Promise.resolve({ error: { status: 429 } }));
    render(<Harness client={client} options={{ messages: { rateLimited: 'Slow down.' } }} />);

    await submitCredentials();

    expect((await screen.findByRole('alert')).textContent).toBe('Slow down.');
  });

  it('clears the previous error when the next attempt starts', async () => {
    const pending = Promise.withResolvers<{ error: null }>();
    const { client, signInEmail } = makeClient(() => Promise.resolve({ error: { status: 401 } }));
    render(<Harness client={client} />);
    await submitCredentials();
    await screen.findByRole('alert');

    signInEmail.mockImplementation(() => pending.promise);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.queryByRole('alert')).toBeNull();
    pending.resolve({ error: null });
  });
});

// region | Helpers

/** Renders the real form with the hook's props, as an app would. */
function Harness({
  client,
  options,
}: {
  client: BetterAuthSignInClient;
  options?: UseBetterAuthSignInOptions;
}): ReactElement {
  const signIn = useBetterAuthSignIn(client, options);
  return <SignInForm appName="Acme" {...signIn} />;
}

/** Makes a fake client whose `signIn.email` succeeds unless an implementation says otherwise. */
function makeClient(
  implementation: BetterAuthSignInClient['signIn']['email'] = () => Promise.resolve({ error: null }),
) {
  const signInEmail = vi.fn(implementation);
  const client: BetterAuthSignInClient = { signIn: { email: signInEmail } };
  return { client, signInEmail };
}

/** Types an email and a password into the form and submits it. */
async function submitCredentials(): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

// endregion | Helpers
