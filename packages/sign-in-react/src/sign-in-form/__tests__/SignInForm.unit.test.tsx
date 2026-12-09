import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { SubmitEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SignInForm, type SignInFormProps } from '../SignInForm.tsx';

afterEach(cleanup);

describe(SignInForm, () => {
  it('names the app, and defaults the heading and the submit label to "Sign in"', () => {
    renderForm();

    expect(screen.getByText('Acme')).toBeDefined();
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeDefined();
    expect(screen.getByRole('form', { name: 'Sign in' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeDefined();
  });

  it('when heading and submitLabel are set, shows them in place of the defaults', () => {
    renderForm({ heading: 'Welcome back', submitLabel: 'Continue' });

    expect(screen.getByRole('heading', { level: 1, name: 'Welcome back' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDefined();
  });

  it.each([
    { identifier: undefined, label: 'Email', name: 'email', type: 'email' },
    {
      identifier: { label: 'Username', name: 'username', type: 'text' },
      label: 'Username',
      name: 'username',
      type: 'text',
    },
    { identifier: { label: 'Work email' }, label: 'Work email', name: 'email', type: 'email' },
  ] as const)('labels the identifier "$label", named "$name" of type "$type"', ({ identifier, label, name, type }) => {
    renderForm({ identifier });

    const input = screen.getByLabelText(label);
    expect(input.getAttribute('name')).toBe(name);
    expect(input.getAttribute('type')).toBe(type);
    expect(input.getAttribute('autocomplete')).toBe('username');
  });

  it('if identifier is false, renders the password field alone and submits only the password', async () => {
    const user = userEvent.setup();
    const received: Array<Array<[string, FormDataEntryValue]>> = [];
    renderForm({
      identifier: false,
      onSubmit: (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        received.push(Array.from(new FormData(event.currentTarget)));
      },
    });

    expect(screen.queryByRole('textbox')).toBeNull();
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(received).toStrictEqual([[['password', 'hunter2']]]);
  });

  it.each([undefined, '', false])('if error is %j, does not render an alert', (error) => {
    renderForm({ error });

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('if error is set, renders it as an alert', () => {
    renderForm({ error: 'The email or password is incorrect. Check both and try again.' });

    expect(screen.getByRole('alert').textContent).toContain('The email or password is incorrect.');
  });

  it.each([undefined, '', false])('if notice is %j, leaves the status region empty', (notice) => {
    renderForm({ notice });

    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('if notice is set, renders it as a status inside the form', () => {
    renderForm({ notice: 'The password was reset. Sign in with the new one.' });

    const status = screen.getByRole('status');
    expect(status.textContent).toContain('The password was reset.');
    expect(screen.getByRole('form', { name: 'Sign in' }).contains(status)).toBe(true);
  });

  it('if notice and error are both set, renders both', () => {
    renderForm({ notice: 'The password was reset.', error: 'The email or password is incorrect.' });

    expect(screen.getByRole('status').textContent).toContain('The password was reset.');
    expect(screen.getByRole('alert').textContent).toContain('The email or password is incorrect.');
  });

  it('when submitted, passes the identifier and the password to onSubmit under their names', async () => {
    const user = userEvent.setup();
    const received: Array<[FormDataEntryValue | null, FormDataEntryValue | null]> = [];
    renderForm({
      onSubmit: (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        received.push([data.get('email'), data.get('password')]);
      },
    });

    await fillAndSubmit(user);

    expect(received).toStrictEqual([['ada@example.com', 'hunter2']]);
  });

  it('while pending, shows the pending label, marks the form busy, and does not call onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent<HTMLFormElement>) => event.preventDefault());
    renderForm({ isPending: true, onSubmit });

    const button = screen.getByRole('button', { name: 'Signing in…' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByRole('form', { name: 'Sign in' }).getAttribute('aria-busy')).toBe('true');

    await fillAndSubmit(user, 'Signing in…');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('passes action and method to the form element', () => {
    renderForm({ action: '/session', method: 'post' });

    const form = screen.getByRole('form', { name: 'Sign in' });
    expect(form.getAttribute('action')).toBe('/session');
    expect(form.getAttribute('method')).toBe('post');
  });

  it('without forgotPasswordHref, does not render a link', () => {
    renderForm();

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('with forgotPasswordHref, puts a "Forgot password?" link between the password and the submit button', async () => {
    const user = userEvent.setup();
    renderForm({ forgotPasswordHref: '/forgot' });

    const link = screen.getByRole('link', { name: 'Forgot password?' });
    expect(link.getAttribute('href')).toBe('/forgot');

    screen.getByLabelText('Password').focus();
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(link);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Sign in' }));
  });

  it('passes navigate to the forgot-password link', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    renderForm({ forgotPasswordHref: '/forgot', forgotPasswordLabel: 'Reset password', navigate });

    await user.click(screen.getByRole('link', { name: 'Reset password' }));

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/forgot');
  });

  it('renders children inside the form', () => {
    renderForm({ children: <input type="checkbox" aria-label="Remember this device" /> });

    const form = screen.getByRole('form', { name: 'Sign in' });
    expect(form.contains(screen.getByRole('checkbox', { name: 'Remember this device' }))).toBe(true);
  });
});

// region | Helpers

/** Types valid credentials and clicks the submit button. */
async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>, submitName = 'Sign in'): Promise<void> {
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'hunter2');
  await user.click(screen.getByRole('button', { name: submitName }));
}

/** Renders the form for an app named "Acme", with the given props. */
function renderForm(props: Partial<SignInFormProps> = {}): void {
  render(<SignInForm appName="Acme" {...props} />);
}

// endregion | Helpers
