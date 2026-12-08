import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { SubmitEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ResetPasswordForm, type ResetPasswordFormProps } from '../ResetPasswordForm.tsx';

afterEach(cleanup);

describe(ResetPasswordForm, () => {
  it('names the app, heads the form "Set a new password", and offers "Set password"', () => {
    renderForm();

    expect(screen.getByText('Acme')).toBeDefined();
    expect(screen.getByRole('form', { name: 'Set a new password' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Set password' })).toBeDefined();
  });

  it('renders one new-password field named newPassword', () => {
    renderForm();

    const input = getInput();
    expect(input.getAttribute('name')).toBe('newPassword');
    expect(input.getAttribute('autocomplete')).toBe('new-password');
    expect(input.required).toBe(true);
  });

  it.each([
    { minLength: undefined, expected: 8 },
    { minLength: 12, expected: 12 },
  ])('with minLength $minLength, requires and states $expected characters', ({ minLength, expected }) => {
    renderForm({ minLength });

    const input = getInput();
    expect(input.minLength).toBe(expected);
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText(`At least ${expected} characters.`).id);
  });

  it('when submitted, passes the new password to onSubmit as newPassword', async () => {
    const user = userEvent.setup();
    const received: Array<FormDataEntryValue | null> = [];
    renderForm({
      onSubmit: (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        received.push(new FormData(event.currentTarget).get('newPassword'));
      },
    });

    await user.type(getInput(), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: 'Set password' }));

    expect(received).toStrictEqual(['correct-horse-battery']);
  });

  it('if error is set, renders it as an alert', () => {
    renderForm({ error: 'This reset link has expired. Request a new one.' });

    expect(screen.getByRole('alert').textContent).toContain('This reset link has expired.');
  });

  it('while pending, shows "Setting password…", marks the form busy, and does not call onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent<HTMLFormElement>) => event.preventDefault());
    renderForm({ isPending: true, onSubmit });

    expect(getForm().getAttribute('aria-busy')).toBe('true');
    await user.type(getInput(), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: 'Setting password…' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('with signInHref, links back to sign-in through navigate', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    renderForm({ signInHref: '/sign-in', navigate });

    await user.click(screen.getByRole('link', { name: 'Back to sign in' }));

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/sign-in');
  });

  it('submits children, such as a hidden reset token, with the new password', () => {
    renderForm({ children: <input type="hidden" name="token" value="abc123" /> });

    expect(new FormData(getForm()).get('token')).toBe('abc123');
  });

  it('without signInHref, does not render a link', () => {
    renderForm();

    expect(screen.queryByRole('link')).toBeNull();
  });
});

// region | Helpers

/** Returns the form, found by its default heading. */
function getForm(): HTMLFormElement {
  const form = screen.getByRole('form', { name: 'Set a new password' });
  if (!(form instanceof HTMLFormElement)) throw new TypeError('The form role does not name a form element');
  return form;
}

/** Returns the new-password input, found by its label. */
function getInput(): HTMLInputElement {
  const input = screen.getByLabelText('New password');
  if (!(input instanceof HTMLInputElement)) throw new TypeError('The new-password label does not name an input');
  return input;
}

/** Renders the form for an app named "Acme", with the given props. */
function renderForm(props: Partial<ResetPasswordFormProps> = {}): void {
  render(<ResetPasswordForm appName="Acme" {...props} />);
}

// endregion | Helpers
