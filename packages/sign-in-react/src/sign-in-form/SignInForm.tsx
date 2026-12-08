import { type ComponentProps, type ReactElement, type ReactNode, type SubmitEvent, useId } from 'react';

import { PasswordField } from '#src/password-field/PasswordField.tsx';

import { WarningIcon } from './WarningIcon.tsx';

/** Overrides for the identifier field, each of which replaces one default of the email field. */
export type SignInIdentifier = Partial<{
  label: string;
  name: string;
  type: 'email' | 'tel' | 'text';
}>;

export interface SignInFormProps extends ComponentProps<'form'> {
  /** The name of the app into which the form signs the user in, shown above the heading. */
  appName: string;
  heading?: string | undefined;
  identifier?: SignInIdentifier | undefined;
  /** A message that names the problem and the fix, announced when it appears. */
  error?: ReactNode;
  /** Shows the pending label and blocks a second submit while the attempt runs. */
  isPending?: boolean | undefined;
  submitLabel?: string | undefined;
  pendingLabel?: string | undefined;
}

const DEFAULT_IDENTIFIER: Required<SignInIdentifier> = { label: 'Email', name: 'email', type: 'email' };

/**
 * A sign-in form: the app's name, a heading, an optional error, an identifier field, a password field, any extra
 * fields passed as children, and a submit button. The native form props pass through, so the form posts natively
 * through `action` and `method`, or hands the submit to `onSubmit`.
 */
export function SignInForm({
  appName,
  heading = 'Sign in',
  identifier,
  error,
  isPending = false,
  submitLabel = 'Sign in',
  pendingLabel = 'Signing in…',
  children,
  className,
  onSubmit,
  ...formProps
}: SignInFormProps): ReactElement {
  const headingId = useId();
  const identifierId = useId();
  const identifierField = { ...DEFAULT_IDENTIFIER, ...identifier };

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
      <div className="sign-in-field">
        <label className="sign-in-label" htmlFor={identifierId}>
          {identifierField.label}
        </label>
        <input
          id={identifierId}
          className="sign-in-input"
          type={identifierField.type}
          name={identifierField.name}
          autoComplete="username"
          required
        />
      </div>
      <PasswordField required />
      {children}
      <button type="submit" className="sign-in-submit" aria-disabled={isPending || undefined}>
        {isPending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}

// region | Helpers

/** Reports whether React renders anything for the node, so that an empty error does not draw an empty alert. */
function isVisibleNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && typeof node !== 'boolean' && node !== '';
}

// endregion | Helpers
