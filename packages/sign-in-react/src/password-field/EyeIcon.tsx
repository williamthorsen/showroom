import type { ReactElement } from 'react';

interface EyeIconProps {
  /** Draws a slash across the eye, for the state in which the password is shown. */
  isSlashed: boolean;
}

/** An eye drawn in the current text colour, hidden from assistive technology. */
export function EyeIcon({ isSlashed }: EyeIconProps): ReactElement {
  return (
    <svg className="sign-in-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6z"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.75" fill="none" stroke="currentColor" strokeWidth={1.6} />
      {isSlashed && <path d="M3 3l14 14" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />}
    </svg>
  );
}
