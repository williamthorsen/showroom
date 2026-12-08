import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { ResetPasswordForm } from '@williamthorsen/sign-in-react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_RESET_PASSWORD_MESSAGES } from '../messages.ts';
import {
  type BetterAuthResetPasswordClient,
  useBetterAuthResetPassword,
  type UseBetterAuthResetPasswordOptions,
} from '../useBetterAuthResetPassword.ts';

const TOKEN = 'reset-token-123';

afterEach(cleanup);

describe(useBetterAuthResetPassword, () => {
  it('sets the typed password with the token, then calls onSuccess once', async () => {
    const { client, resetPassword } = makeClient();
    const onSuccess = vi.fn();
    render(<Harness client={client} options={{ token: TOKEN, onSuccess }} />);

    await submitPassword();

    expect(resetPassword).toHaveBeenCalledExactlyOnceWith({ newPassword: 'new-secret-1', token: TOKEN });
    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledOnce();
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the pending label while the attempt runs', async () => {
    const pending = Promise.withResolvers<{ error: null }>();
    const { client } = makeClient(() => pending.promise);
    render(<Harness client={client} />);

    await submitPassword();

    expect(screen.getByRole('button', { name: 'Setting password…' })).toBeDefined();

    pending.resolve({ error: null });

    expect(await screen.findByRole('button', { name: 'Set password' })).toBeDefined();
  });

  it.each([
    { error: { status: 400, code: 'INVALID_TOKEN' }, failure: 'invalidToken' },
    { error: { status: 400, code: 'PASSWORD_TOO_SHORT' }, failure: 'passwordTooShort' },
    { error: { status: 400, code: 'PASSWORD_TOO_LONG' }, failure: 'passwordTooLong' },
    { error: { status: 429 }, failure: 'rateLimited' },
    { error: { status: 400, code: 'USER_NOT_FOUND' }, failure: 'failed' },
    { error: { status: 500 }, failure: 'failed' },
  ] as const)('shows the $failure message for code $error.code and skips onSuccess', async ({ error, failure }) => {
    const { client } = makeClient(() => Promise.resolve({ error }));
    const onSuccess = vi.fn();
    render(<Harness client={client} options={{ token: TOKEN, onSuccess }} />);

    await submitPassword();

    expect((await screen.findByRole('alert')).textContent).toBe(DEFAULT_RESET_PASSWORD_MESSAGES[failure]);
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('shows the failed message when the request rejects', async () => {
    const { client } = makeClient(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<Harness client={client} />);

    await submitPassword();

    expect((await screen.findByRole('alert')).textContent).toBe(DEFAULT_RESET_PASSWORD_MESSAGES.failed);
  });

  it('shows an overriding message in place of the default', async () => {
    const { client } = makeClient(() => Promise.resolve({ error: { status: 400, code: 'INVALID_TOKEN' } }));
    render(<Harness client={client} options={{ token: TOKEN, messages: { invalidToken: 'Link expired.' } }} />);

    await submitPassword();

    expect((await screen.findByRole('alert')).textContent).toBe('Link expired.');
  });

  it.each([
    { label: 'null', token: null },
    { label: 'undefined', token: undefined },
    { label: 'empty', token: '' },
  ])(
    'shows the invalidToken message from the start and does not call the client when the token is $label',
    async ({ token }) => {
      const { client, resetPassword } = makeClient();
      render(<Harness client={client} options={{ token }} />);

      expect(screen.getByRole('alert').textContent).toBe(DEFAULT_RESET_PASSWORD_MESSAGES.invalidToken);

      await submitPassword();

      expect(resetPassword).not.toHaveBeenCalled();
      expect(screen.getByRole('alert').textContent).toBe(DEFAULT_RESET_PASSWORD_MESSAGES.invalidToken);
      expect(screen.getByRole('button', { name: 'Set password' })).toBeDefined();
    },
  );

  it('clears the invalidToken message when a token arrives after the first render', async () => {
    const { client, resetPassword } = makeClient();
    const { rerender } = render(<Harness client={client} options={{ token: undefined }} />);

    rerender(<Harness client={client} options={{ token: TOKEN }} />);

    expect(screen.queryByRole('alert')).toBeNull();

    await submitPassword();

    expect(resetPassword).toHaveBeenCalledExactlyOnceWith({ newPassword: 'new-secret-1', token: TOKEN });
  });
});

// region | Helpers

/** Renders the real form with the hook's props, as an app would. */
function Harness({
  client,
  options = { token: TOKEN },
}: {
  client: BetterAuthResetPasswordClient;
  options?: UseBetterAuthResetPasswordOptions;
}): ReactElement {
  const reset = useBetterAuthResetPassword(client, options);
  return <ResetPasswordForm appName="Acme" {...reset} />;
}

/** Makes a fake client whose `resetPassword` succeeds unless an implementation says otherwise. */
function makeClient(
  implementation: BetterAuthResetPasswordClient['resetPassword'] = () => Promise.resolve({ error: null }),
) {
  const resetPassword = vi.fn(implementation);
  const client: BetterAuthResetPasswordClient = { resetPassword };
  return { client, resetPassword };
}

/** Types a new password into the form and submits it. */
async function submitPassword(): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('New password'), 'new-secret-1');
  await user.click(screen.getByRole('button', { name: 'Set password' }));
}

// endregion | Helpers
