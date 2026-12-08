import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { RequestPasswordResetForm } from '@williamthorsen/sign-in-react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_REQUEST_PASSWORD_RESET_MESSAGES } from '../messages.ts';
import {
  type BetterAuthRequestPasswordResetClient,
  useBetterAuthRequestPasswordReset,
  type UseBetterAuthRequestPasswordResetOptions,
} from '../useBetterAuthRequestPasswordReset.ts';

const REDIRECT_TO = 'https://acme.example/reset-password';
const SENT_MESSAGE = /a link to set a new password is on its way/;

afterEach(cleanup);

describe(useBetterAuthRequestPasswordReset, () => {
  it('requests a link for the typed email, shows the sent message, and calls onSuccess once', async () => {
    const { client, requestPasswordReset } = makeClient();
    const onSuccess = vi.fn();
    render(<Harness client={client} options={{ redirectTo: REDIRECT_TO, onSuccess }} />);

    await submitEmail();

    expect(requestPasswordReset).toHaveBeenCalledExactlyOnceWith({
      email: 'ada@example.com',
      redirectTo: REDIRECT_TO,
    });
    expect(await screen.findByText(SENT_MESSAGE)).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Send reset link' })).toBeNull();
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it('shows the pending label while the request runs', async () => {
    const pending = Promise.withResolvers<{ error: null }>();
    const { client } = makeClient(() => pending.promise);
    render(<Harness client={client} />);

    await submitEmail();

    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDefined();

    pending.resolve({ error: null });

    expect(await screen.findByText(SENT_MESSAGE)).toBeDefined();
  });

  it.each([
    { error: { status: 429 }, failure: 'rateLimited' },
    { error: { status: 400, code: 'RESET_PASSWORD_DISABLED' }, failure: 'failed' },
    { error: { status: 500 }, failure: 'failed' },
  ] as const)(
    'shows the $failure message for status $error.status, keeps the form, and skips onSuccess',
    async ({ error, failure }) => {
      const { client } = makeClient(() => Promise.resolve({ error }));
      const onSuccess = vi.fn();
      render(<Harness client={client} options={{ redirectTo: REDIRECT_TO, onSuccess }} />);

      await submitEmail();

      expect((await screen.findByRole('alert')).textContent).toBe(DEFAULT_REQUEST_PASSWORD_RESET_MESSAGES[failure]);
      expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('ada@example.com');
      expect(screen.getByRole('status').textContent).toBe('');
      expect(onSuccess).not.toHaveBeenCalled();
    },
  );

  it('shows the failed message when the request rejects', async () => {
    const { client } = makeClient(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<Harness client={client} />);

    await submitEmail();

    expect((await screen.findByRole('alert')).textContent).toBe(DEFAULT_REQUEST_PASSWORD_RESET_MESSAGES.failed);
  });

  it('shows an overriding message in place of the default', async () => {
    const { client } = makeClient(() => Promise.resolve({ error: { status: 429 } }));
    render(<Harness client={client} options={{ redirectTo: REDIRECT_TO, messages: { rateLimited: 'Slow down.' } }} />);

    await submitEmail();

    expect((await screen.findByRole('alert')).textContent).toBe('Slow down.');
  });

  it('clears the previous error when the next attempt starts', async () => {
    const pending = Promise.withResolvers<{ error: null }>();
    const { client, requestPasswordReset } = makeClient(() => Promise.resolve({ error: { status: 429 } }));
    render(<Harness client={client} />);
    await submitEmail();
    await screen.findByRole('alert');

    requestPasswordReset.mockImplementation(() => pending.promise);
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(screen.queryByRole('alert')).toBeNull();
    pending.resolve({ error: null });
  });
});

// region | Helpers

/** Renders the real form with the hook's props, as an app would. */
function Harness({
  client,
  options = { redirectTo: REDIRECT_TO },
}: {
  client: BetterAuthRequestPasswordResetClient;
  options?: UseBetterAuthRequestPasswordResetOptions;
}): ReactElement {
  const request = useBetterAuthRequestPasswordReset(client, options);
  return <RequestPasswordResetForm appName="Acme" {...request} />;
}

/** Makes a fake client whose `requestPasswordReset` succeeds unless an implementation says otherwise. */
function makeClient(
  implementation: BetterAuthRequestPasswordResetClient['requestPasswordReset'] = () => Promise.resolve({ error: null }),
) {
  const requestPasswordReset = vi.fn(implementation);
  const client: BetterAuthRequestPasswordResetClient = { requestPasswordReset };
  return { client, requestPasswordReset };
}

/** Types an email into the form and submits it. */
async function submitEmail(): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.click(screen.getByRole('button', { name: 'Send reset link' }));
}

// endregion | Helpers
