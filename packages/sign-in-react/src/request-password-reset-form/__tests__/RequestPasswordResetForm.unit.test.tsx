import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { SubmitEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RequestPasswordResetForm, type RequestPasswordResetFormProps } from '../RequestPasswordResetForm.tsx';

afterEach(cleanup);

describe(RequestPasswordResetForm, () => {
  it('names the app, heads the form "Reset your password", and offers "Send reset link"', () => {
    renderForm();

    expect(screen.getByText('Acme')).toBeDefined();
    expect(screen.getByRole('form', { name: 'Reset your password' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Send reset link' })).toBeDefined();
  });

  it('describes the email field with what the request sends', () => {
    renderForm();

    const input = screen.getByLabelText('Email');
    const description = screen.getByText('A link to set a new password is sent to this address.');
    expect(input.getAttribute('aria-describedby')).toBe(description.id);
    expect(input.getAttribute('name')).toBe('email');
  });

  it('when submitted, passes the identifier to onSubmit under its name', async () => {
    const user = userEvent.setup();
    const received: Array<FormDataEntryValue | null> = [];
    renderForm({
      identifier: { label: 'Username', name: 'username', type: 'text' },
      onSubmit: (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        received.push(new FormData(event.currentTarget).get('username'));
      },
    });

    await user.type(screen.getByLabelText('Username'), 'ada');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(received).toStrictEqual(['ada']);
  });

  it('before sending, renders an empty status region', () => {
    renderForm();

    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('once sent, puts the message in the status region and removes the field and the button', () => {
    renderForm({ isSent: true });

    expect(screen.getByRole('status').textContent).toContain('If an account uses this address');
    expect(screen.queryByLabelText('Email')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('if sentMessage is set, shows it in place of the default', () => {
    renderForm({ isSent: true, sentMessage: 'Check your email.' });

    expect(screen.getByRole('status').textContent).toBe('Check your email.');
  });

  it('if error is set, renders it as an alert', () => {
    renderForm({ error: 'Too many requests. Wait a minute, then try again.' });

    expect(screen.getByRole('alert').textContent).toContain('Too many requests.');
  });

  it('while pending, shows "Sending…", marks the form busy, and does not call onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent<HTMLFormElement>) => event.preventDefault());
    renderForm({ isPending: true, onSubmit });

    expect(screen.getByRole('form', { name: 'Reset your password' }).getAttribute('aria-busy')).toBe('true');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Sending…' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('renders children inside the form until sent', () => {
    const children = <input type="hidden" name="source" value="settings" />;
    const { rerender } = render(<RequestPasswordResetForm appName="Acme">{children}</RequestPasswordResetForm>);

    const form = screen.getByRole('form', { name: 'Reset your password' });
    expect(form.querySelector('input[name="source"]')).not.toBeNull();

    rerender(
      <RequestPasswordResetForm appName="Acme" isSent>
        {children}
      </RequestPasswordResetForm>,
    );
    expect(form.querySelector('input[name="source"]')).toBeNull();
  });

  it('without signInHref, does not render a link', () => {
    renderForm();

    expect(screen.queryByRole('link')).toBeNull();
  });

  it.each([false, true])('with signInHref, links back to sign-in when isSent is %s', (isSent) => {
    renderForm({ signInHref: '/sign-in', isSent });

    expect(screen.getByRole('link', { name: 'Back to sign in' }).getAttribute('href')).toBe('/sign-in');
  });

  it('passes navigate to the sign-in link', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    renderForm({ signInHref: '/sign-in', navigate });

    await user.click(screen.getByRole('link', { name: 'Back to sign in' }));

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/sign-in');
  });
});

// region | Helpers

/** Renders the form for an app named "Acme", with the given props. */
function renderForm(props: Partial<RequestPasswordResetFormProps> = {}): void {
  render(<RequestPasswordResetForm appName="Acme" {...props} />);
}

// endregion | Helpers
