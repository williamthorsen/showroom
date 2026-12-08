import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { FormLink } from '#src/form-parts/FormLink.tsx';
import { FormShell } from '#src/form-parts/FormShell.tsx';
import { IdentifierField, type SignInIdentifier } from '#src/form-parts/IdentifierField.tsx';

export interface RequestPasswordResetFormProps extends ComponentProps<'form'> {
  /** The name of the app whose password the form resets, shown above the heading. */
  appName: string;
  heading?: string | undefined;
  identifier?: SignInIdentifier | undefined;
  /** A message that names the problem and the fix, announced when it appears. */
  error?: ReactNode;
  /** Shows the pending label and blocks a second submit while the request runs. */
  isPending?: boolean | undefined;
  /** Replaces the field and the button with `sentMessage`, announced as a status, once the request succeeds. */
  isSent?: boolean | undefined;
  sentMessage?: ReactNode;
  submitLabel?: string | undefined;
  pendingLabel?: string | undefined;
  /** The address of the app's sign-in page; without it, the form does not link back to one. */
  signInHref?: string | undefined;
  signInLabel?: string | undefined;
  /** Receives the href of a plain left-click on a link in place of the browser's navigation, such as a router's. */
  navigate?: ((href: string) => void) | undefined;
}

const DEFAULT_SENT_MESSAGE =
  'If an account uses this address, a link to set a new password is on its way. Check the inbox and the spam folder.';

/**
 * A form that requests a password-reset link: the app's name, a heading, an optional error, an identifier field, any
 * extra fields passed as children, a submit button, and an optional link back to sign-in. Once sent, a status message
 * takes the place of the fields and the button. The native form props pass through, as on `SignInForm`.
 */
export function RequestPasswordResetForm({
  heading = 'Reset your password',
  identifier,
  isPending = false,
  isSent = false,
  sentMessage = DEFAULT_SENT_MESSAGE,
  submitLabel = 'Send reset link',
  pendingLabel = 'Sending…',
  signInHref,
  signInLabel = 'Back to sign in',
  navigate,
  children,
  ...shellProps
}: RequestPasswordResetFormProps): ReactElement {
  return (
    <FormShell
      {...shellProps}
      heading={heading}
      isPending={isPending}
      submitLabel={submitLabel}
      pendingLabel={pendingLabel}
      showSubmit={!isSent}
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
      {/* Rendered while empty, so that the message is announced when it arrives. */}
      <div role="status" className="sign-in-status">
        {isSent && sentMessage}
      </div>
      {!isSent && (
        <>
          <IdentifierField
            identifier={identifier}
            description="A link to set a new password is sent to this address."
          />
          {children}
        </>
      )}
    </FormShell>
  );
}
