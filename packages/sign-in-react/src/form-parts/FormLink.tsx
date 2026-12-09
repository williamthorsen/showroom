'use client';

import type { ComponentProps, MouseEvent, ReactElement } from 'react';

export interface FormLinkProps extends ComponentProps<'a'> {
  /** Receives the href of a plain left-click in place of the browser's navigation, such as a router's `navigate`. */
  navigate?: ((href: string) => void) | undefined;
}

/**
 * A text link that navigates natively, or through `navigate` when it is set. A click with a modifier key or another
 * button, and a link that sets `target`, keep the browser's behaviour.
 */
export function FormLink({ navigate, className, onClick, ...anchorProps }: FormLinkProps): ReactElement {
  function handleClick(event: MouseEvent<HTMLAnchorElement>): void {
    onClick?.(event);
    const { href, target } = anchorProps;
    if (navigate === undefined || href === undefined || target !== undefined) return;
    if (event.defaultPrevented || !isPlainPrimaryClick(event)) return;
    event.preventDefault();
    navigate(href);
  }

  return (
    <a
      {...anchorProps}
      className={className === undefined ? 'sign-in-link' : `sign-in-link ${className}`}
      onClick={handleClick}
    />
  );
}

// region | Helpers

/** Reports whether the click is a left-click without a modifier key, the one that a router takes over. */
function isPlainPrimaryClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

// endregion | Helpers
