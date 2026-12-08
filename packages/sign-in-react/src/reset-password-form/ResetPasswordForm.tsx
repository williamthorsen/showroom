import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { FormLink } from '#src/form-parts/FormLink.tsx';
import { FormShell } from '#src/form-parts/FormShell.tsx';
import { PasswordField } from '#src/password-field/PasswordField.tsx';

export interface ResetPasswordFormProps extends ComponentProps<'form'> {
  /** The name of the app whose password the form sets, shown above the heading. */
  appName: string;
  heading?: string | undefined;
  /** A message that names the problem and the fix, announced when it appears. */
  error?: ReactNode;
  /** Shows the pending label and blocks a second submit while the attempt runs. */
  isPending?: boolean | undefined;
  /** The fewest characters that the new password takes, stated under the field and checked before submit. */
  minLength?: number | undefined;
  submitLabel?: string | undefined;
  pendingLabel?: string | undefined;
  /** The address of the app's sign-in page; without it, the form does not link back to one. */
  signInHref?: string | undefined;
  signInLabel?: string | undefined;
  /** Receives the href of a plain left-click on a link in place of the browser's navigation, such as a router's. */
  navigate?: ((href: string) => void) | undefined;
}

/**
 * A form that sets a new password from a reset link: the app's name, a heading, an optional error, a new-password
 * field named `newPassword` that states its minimum length, any extra fields passed as children, such as a hidden
 * reset token, a submit button, and an optional link back to sign-in. The native form props pass through, as on
 * `SignInForm`.
 */
export function ResetPasswordForm({
  heading = 'Set a new password',
  isPending = false,
  minLength = 8,
  submitLabel = 'Set password',
  pendingLabel = 'Setting password…',
  signInHref,
  signInLabel = 'Back to sign in',
  navigate,
  children,
  ...shellProps
}: ResetPasswordFormProps): ReactElement {
  return (
    <FormShell
      {...shellProps}
      heading={heading}
      isPending={isPending}
      submitLabel={submitLabel}
      pendingLabel={pendingLabel}
      footer={
        signInHref !== undefined && (
          <div className="sign-in-footer">
            <FormLink href={signInHref} navigate={navigate}>
              {signInLabel}
            </FormLink>
          </div>
        )
      }
    >
      <PasswordField
        label="New password"
        name="newPassword"
        autoComplete="new-password"
        minLength={minLength}
        description={`At least ${minLength} characters.`}
        required
      />
      {children}
    </FormShell>
  );
}
