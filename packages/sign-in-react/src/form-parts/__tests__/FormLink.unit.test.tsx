import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FormLink, type FormLinkProps } from '../FormLink.tsx';

afterEach(cleanup);

describe(FormLink, () => {
  it('renders an anchor with the link class and the given href', () => {
    renderLink();

    const link = getLink();
    expect(link.getAttribute('href')).toBe('/forgot');
    expect(link.className).toBe('sign-in-link');
  });

  it('on a plain left-click, calls navigate with the href and prevents the native navigation', () => {
    const navigate = vi.fn();
    renderLink({ navigate });

    const isNotCancelled = fireEvent.click(getLink(), { button: 0 });

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/forgot');
    expect(isNotCancelled).toBe(false);
  });

  it.each([
    { label: 'Alt', init: { altKey: true } },
    { label: 'Ctrl', init: { ctrlKey: true } },
    { label: 'Meta', init: { metaKey: true } },
    { label: 'Shift', init: { shiftKey: true } },
    { label: 'middle-button', init: { button: 1 } },
  ])('on a $label click, keeps the native navigation', ({ init }) => {
    const navigate = vi.fn();
    renderLink({ navigate });

    const isNotCancelled = fireEvent.click(getLink(), init);

    expect(navigate).not.toHaveBeenCalled();
    expect(isNotCancelled).toBe(true);
  });

  it('when target is set, keeps the native navigation', () => {
    const navigate = vi.fn();
    renderLink({ navigate, target: '_blank' });

    const isNotCancelled = fireEvent.click(getLink());

    expect(navigate).not.toHaveBeenCalled();
    expect(isNotCancelled).toBe(true);
  });

  it('without navigate, keeps the native navigation', () => {
    renderLink();

    expect(fireEvent.click(getLink())).toBe(true);
  });

  it('when its own onClick prevents the default, does not call navigate', () => {
    const navigate = vi.fn();
    renderLink({ navigate, onClick: (event) => event.preventDefault() });

    fireEvent.click(getLink());

    expect(navigate).not.toHaveBeenCalled();
  });
});

// region | Helpers

/** Returns the rendered link, found by its text. */
function getLink(): HTMLElement {
  return screen.getByRole('link', { name: 'Forgot password?' });
}

/** Renders a "Forgot password?" link to `/forgot`, with the given props. */
function renderLink(props: Partial<FormLinkProps> = {}): void {
  render(
    <FormLink href="/forgot" {...props}>
      Forgot password?
    </FormLink>,
  );
}

// endregion | Helpers
