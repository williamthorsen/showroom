import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { FormLink } from '#src/form-parts/FormLink.tsx';
import { FormShell } from '#src/form-parts/FormShell.tsx';
import { IdentifierField, type SignInIdentifier } from '#src/form-parts/IdentifierField.tsx';
import { InfoIcon } from '#src/form-parts/InfoIcon.tsx';
import { isVisibleNode } from '#src/form-parts/is-visible-node.ts';
import { PasswordField } from '#src/password-field/PasswordField.tsx';

export type { SignInIdentifier } from '#src/form-parts/IdentifierField.tsx';

export interface SignInFormProps extends ComponentProps<'form'> {
  /** The name of the app into which the form signs the user in, shown above the heading. */
  appName: string;
  heading?: string | undefined;
  /** Overrides for the identifier field, or `false` to sign in with a password alone. */
  identifier?: SignInIdentifier | false | undefined;
  /** A message that names the problem and the fix, announced when it appears. */
  error?: ReactNode;
  /** A status that is not an error, such as the outcome of a completed password reset, announced when it appears. */
  notice?: ReactNode;
  /** Shows the pending label and blocks a second submit while the attempt runs. */
  isPending?: boolean | undefined;
  submitLabel?: string | undefined;
  pendingLabel?: string | undefined;
  /** The address of the app's password-reset request page; without it, the form does not link to one. */
  forgotPasswordHref?: string | undefined;
  forgotPasswordLabel?: string | undefined;
  /** Receives the href of a plain left-click on a link in place of the browser's navigation, such as a router's. */
  navigate?: ((href: string) => void) | undefined;
}

/**
 * A sign-in form: the app's name, a heading, an optional error, an optional notice, an optional identifier field, a
 * password field, an optional link to reset a forgotten password, any extra fields passed as children, and a submit
 * button. The native form props pass through, so the form posts natively through `action` and `method`, or hands the
 * submit to `onSubmit`.
 */
export function SignInForm({
  heading = 'Sign in',
  identifier,
  notice,
  isPending = false,
  submitLabel = 'Sign in',
  pendingLabel = 'Signing in…',
  forgotPasswordHref,
  forgotPasswordLabel = 'Forgot password?',
  navigate,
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
      {/* Rendered while empty, so that a notice set after mount is announced. */}
      <div role="status" className="sign-in-status">
        {isVisibleNode(notice) && (
          <div className="sign-in-notice">
            <InfoIcon />
            <div className="sign-in-notice-message">{notice}</div>
          </div>
        )}
      </div>
      {identifier !== false && <IdentifierField identifier={identifier} />}
      <PasswordField required />
      {forgotPasswordHref !== undefined && (
        <div className="sign-in-aside">
          <FormLink href={forgotPasswordHref} navigate={navigate}>
            {forgotPasswordLabel}
          </FormLink>
        </div>
      )}
      {children}
    </FormShell>
  );
}
