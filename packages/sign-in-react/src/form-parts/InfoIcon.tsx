import type { ReactElement } from 'react';

/** An information sign drawn in the current text colour, hidden from assistive technology. */
export function InfoIcon(): ReactElement {
  return (
    <svg className="sign-in-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="7.7" fill="none" stroke="currentColor" strokeWidth={1.6} />
      <path d="M10 9v5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      <circle cx="10" cy="6.2" r="1" fill="currentColor" />
    </svg>
  );
}
