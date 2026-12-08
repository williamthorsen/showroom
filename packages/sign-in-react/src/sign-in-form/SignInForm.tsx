import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { FormShell } from '#src/form-parts/FormShell.tsx';
import { IdentifierField, type SignInIdentifier } from '#src/form-parts/IdentifierField.tsx';
import { PasswordField } from '#src/password-field/PasswordField.tsx';

export type { SignInIdentifier } from '#src/form-parts/IdentifierField.tsx';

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

/**
 * A sign-in form: the app's name, a heading, an optional error, an identifier field, a password field, any extra
 * fields passed as children, and a submit button. The native form props pass through, so the form posts natively
 * through `action` and `method`, or hands the submit to `onSubmit`.
 */
export function SignInForm({
  heading = 'Sign in',
  identifier,
  isPending = false,
  submitLabel = 'Sign in',
  pendingLabel = 'Signing in…',
  children,
  ...shellProps
}: SignInFormProps): ReactElement {
  return (
    <FormShell
      {...shellProps}
      heading={heading}
      isPending={isPending}
      submitLabel={submitLabel}
      pendingLabel={pendingLabel}
    >
      <IdentifierField identifier={identifier} />
      <PasswordField required />
      {children}
    </FormShell>
  );
}
