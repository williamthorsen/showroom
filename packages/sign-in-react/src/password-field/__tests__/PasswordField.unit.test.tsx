import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { PasswordField, type PasswordFieldProps } from '../PasswordField.tsx';

afterEach(cleanup);

describe(PasswordField, () => {
  it('hides the password on load', () => {
    renderField();

    expect(getInput()).toHaveProperty('type', 'password');
    expect(getToggle().getAttribute('aria-pressed')).toBe('false');
  });

  it('when the toggle is clicked, switches between shown and hidden and keeps its name and the value', async () => {
    const user = userEvent.setup();
    renderField();
    await user.type(getInput(), 'hunter2');

    await user.click(getToggle());
    expect(getInput()).toHaveProperty('type', 'text');
    expect(getToggle().getAttribute('aria-pressed')).toBe('true');

    await user.click(getToggle());
    expect(getInput()).toHaveProperty('type', 'password');
    expect(getToggle().getAttribute('aria-pressed')).toBe('false');
    expect(getInput()).toHaveProperty('value', 'hunter2');
  });

  it('when its form submits, hides the password again', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Sign in" onSubmit={(event) => event.preventDefault()}>
        <PasswordField />
      </form>,
    );
    await user.click(getToggle());

    fireEvent.submit(screen.getByRole('form'));

    expect(getInput()).toHaveProperty('type', 'password');
  });

  it.each([
    { props: {}, name: 'password', autoComplete: 'current-password' },
    { props: { name: 'new', autoComplete: 'new-password' }, name: 'new', autoComplete: 'new-password' },
  ])('sets name "$name" and autocomplete "$autoComplete"', ({ props, name, autoComplete }) => {
    renderField(props);

    expect(getInput().getAttribute('name')).toBe(name);
    expect(getInput().getAttribute('autocomplete')).toBe(autoComplete);
  });

  it('without a description, does not describe the input', () => {
    renderField();

    expect(getInput().hasAttribute('aria-describedby')).toBe(false);
  });

  it('if description is set, renders it as the accessible description of the input', () => {
    renderField({ description: 'At least 8 characters.' });

    expect(readDescription(getInput())).toBe('At least 8 characters.');
  });

  it("keeps the caller's aria-describedby alongside the description", () => {
    render(
      <>
        <p id="rules">Avoid a reused password.</p>
        <PasswordField description="At least 8 characters." aria-describedby="rules" />
      </>,
    );

    expect(readDescription(getInput())).toBe('Avoid a reused password. At least 8 characters.');
  });

  it('passes the input element to a ref', () => {
    const ref = createRef<HTMLInputElement>();
    renderField({ ref });

    expect(ref.current).toBe(getInput());
  });

  describe('tooltip', () => {
    it('shows while the pointer is over the toggle', async () => {
      const user = userEvent.setup();
      renderField();

      await user.hover(getToggle());
      expect(getTooltip().hidden).toBe(false);

      await user.unhover(getToggle());
      expect(getTooltip().hidden).toBe(true);
    });

    it('shows on focus, hides on Escape, and shows again on the next focus', async () => {
      const user = userEvent.setup();
      renderField();
      getInput().focus();

      await user.tab();
      expect(getToggle()).toBe(document.activeElement);
      expect(getTooltip().hidden).toBe(false);

      await user.keyboard('{Escape}');
      expect(getTooltip().hidden).toBe(true);
      expect(getToggle()).toBe(document.activeElement);

      await user.tab({ shift: true });
      await user.tab();
      expect(getTooltip().hidden).toBe(false);
    });
  });
});

// region | Helpers

/** Returns the text of the elements that `aria-describedby` names, joined in order. */
function readDescription(element: HTMLElement): string {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ');
}

/** Returns the password input, found by its label. */
function getInput(): HTMLInputElement {
  const input = screen.getByLabelText('Password');
  if (!(input instanceof HTMLInputElement)) throw new TypeError('The password label does not name an input');
  return input;
}

/** Returns the toggle, found by its constant name. */
function getToggle(): HTMLElement {
  return screen.getByRole('button', { name: 'Show password' });
}

/** Returns the tooltip, whether or not it is hidden. */
function getTooltip(): HTMLElement {
  return screen.getByRole('tooltip', { hidden: true });
}

/** Renders the field on its own. */
function renderField(props: PasswordFieldProps = {}): void {
  render(<PasswordField {...props} />);
}

// endregion | Helpers
