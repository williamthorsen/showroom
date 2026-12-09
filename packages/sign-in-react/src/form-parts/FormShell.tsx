'use client';

import { type ComponentProps, type ReactElement, type ReactNode, type SubmitEvent, useId } from 'react';

import { WarningIcon } from './WarningIcon.tsx';

export interface FormShellProps extends ComponentProps<'form'> {
  appName: string;
  heading: string;
  error?: ReactNode;
  isPending: boolean;
  submitLabel: string;
  pendingLabel: string;
  /** Renders the submit button; `false` leaves the form without one. */
  showSubmit?: boolean | undefined;
  /** Content rendered after the submit button, inside the form. */
  footer?: ReactNode;
}

/**
 * The frame that every form of the package shares: the app's name, a heading that names the form, an optional error,
 * the form's own fields, a submit button that blocks a second submit while pending, and a footer.
 */
export function FormShell({
  appName,
  heading,
  error,
  isPending,
  submitLabel,
  pendingLabel,
  showSubmit = true,
  footer,
  children,
  className,
  onSubmit,
  ...formProps
}: FormShellProps): ReactElement {
  const headingId = useId();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    if (isPending) {
      event.preventDefault();
      return;
    }
    onSubmit?.(event);
  }

  return (
    <form
      aria-labelledby={headingId}
      {...formProps}
      className={className === undefined ? 'sign-in-form' : `sign-in-form ${className}`}
      aria-busy={isPending || undefined}
      onSubmit={handleSubmit}
    >
      <header className="sign-in-header">
        <p className="sign-in-app-name">{appName}</p>
        <h1 id={headingId} className="sign-in-heading">
          {heading}
        </h1>
      </header>
      {isVisibleNode(error) && (
        <div role="alert" className="sign-in-error">
          <WarningIcon />
          <div className="sign-in-error-message">{error}</div>
        </div>
      )}
      {children}
      {showSubmit && (
        <button type="submit" className="sign-in-submit" aria-disabled={isPending || undefined}>
          {isPending ? pendingLabel : submitLabel}
        </button>
      )}
      {footer}
    </form>
  );
}

// region | Helpers

/** Reports whether React renders anything for the node, so that an empty error does not draw an empty alert. */
function isVisibleNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && typeof node !== 'boolean' && node !== '';
}

// endregion | Helpers
