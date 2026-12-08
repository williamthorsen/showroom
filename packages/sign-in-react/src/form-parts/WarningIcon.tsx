import type { ReactElement } from 'react';

/** A warning sign drawn in the current text colour, hidden from assistive technology. */
export function WarningIcon(): ReactElement {
  return (
    <svg className="sign-in-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M10 2.5 18.5 17h-17z" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M10 8v4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      <circle cx="10" cy="14.4" r="1" fill="currentColor" />
    </svg>
  );
}
