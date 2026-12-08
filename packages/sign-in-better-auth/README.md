<!-- readme-type: library -->

# @williamthorsen/sign-in-better-auth

Connects a [Better Auth](https://www.better-auth.com) client to the [`sign-in-react`](../sign-in-react/README.md) forms for signing in and for resetting a forgotten password: It submits the form, maps failures to messages, and reports the pending state.

<!-- section:release-notes --><!-- /section:release-notes -->

```tsx
import { useBetterAuthSignIn } from '@williamthorsen/sign-in-better-auth';
import { SignInForm } from '@williamthorsen/sign-in-react';

function SignInPage() {
  const signIn = useBetterAuthSignIn(authClient, { onSuccess: () => navigate('/') });
  return <SignInForm appName="Acme" {...signIn} />;
}
```

## Why

Each sign-in or password-reset form on Better Auth needs the same glue: reading the fields, calling the endpoint, turning an error into a message that names the fix, and blocking a second submit while the first runs. Each hook returns that glue as props of its form; every other prop of the form stays with the app.

`authClient` is a client made by Better Auth's `createAuthClient`, against a server with email-and-password sign-in enabled. `useBetterAuthSignIn` reads the form's `email` and `password` fields, which are `SignInForm`'s defaults. React 19 is the only peer dependency (`^19.0.0`).

## Messages

A failed sign-in shows one of four messages, chosen by the error's code, then by its HTTP status:

| Kind                 | When                                       | Default message                                                                                |
| -------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `invalidCredentials` | `INVALID_EMAIL_OR_PASSWORD`, or 401        | The email or password is incorrect. Check both and try again.                                  |
| `emailNotVerified`   | `EMAIL_NOT_VERIFIED`, or 403               | This email address is not verified yet. Open the link in the verification email, then sign in. |
| `rateLimited`        | 429                                        | Too many sign-in attempts. Wait a minute, then try again.                                      |
| `failed`             | Any other error, or a request that rejects | Sign-in failed. Check the connection and try again.                                            |

`messages` replaces any of them, with text or any React node:

```tsx
useBetterAuthSignIn(authClient, {
  messages: {
    emailNotVerified: (
      <>
        Verify this email address first. <a href="/verify">Resend the link</a>.
      </>
    ),
  },
});
```

`DEFAULT_SIGN_IN_MESSAGES` exports the defaults.

## Password reset

Two hooks drive the two pages of a reset: `useBetterAuthRequestPasswordReset` emails a link from `RequestPasswordResetForm`, and `useBetterAuthResetPassword` sets the new password from `ResetPasswordForm` on the page that the link opens.

```tsx
import { useBetterAuthRequestPasswordReset, useBetterAuthResetPassword } from '@williamthorsen/sign-in-better-auth';
import { RequestPasswordResetForm, ResetPasswordForm } from '@williamthorsen/sign-in-react';

function ForgotPasswordPage() {
  const request = useBetterAuthRequestPasswordReset(authClient, { redirectTo: 'https://acme.example/reset-password' });
  return <RequestPasswordResetForm appName="Acme" signInHref="/sign-in" {...request} />;
}

function ResetPasswordPage() {
  const token = useSearchParams().get('token');
  const reset = useBetterAuthResetPassword(authClient, { token, onSuccess: () => navigate('/sign-in') });
  return <ResetPasswordForm appName="Acme" signInHref="/sign-in" {...reset} />;
}
```

The server needs `emailAndPassword.sendResetPassword`, and `redirectTo` must be on one of its trusted origins. The request hook reads the form's `email` field, so the form keeps its default identifier. Better Auth reports success whether or not an account uses the address, so `isSent` does not reveal which addresses have accounts.

The emailed link opens `redirectTo` with a `token` query parameter, or with `error=INVALID_TOKEN` and no token when the link has expired. The app reads `token` from its router; while it is missing or empty, the reset form shows the `invalidToken` message and does not submit.

### Request messages

| Kind          | When                                       | Default message                                                       |
| ------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| `rateLimited` | 429                                        | Too many reset requests. Wait a minute, then try again.               |
| `failed`      | Any other error, or a request that rejects | The reset link could not be sent. Check the connection and try again. |

### Reset messages

| Kind               | When                                       | Default message                                                    |
| ------------------ | ------------------------------------------ | ------------------------------------------------------------------ |
| `invalidToken`     | `INVALID_TOKEN`, or a missing token        | This reset link is invalid or has expired. Request a new link.     |
| `passwordTooShort` | `PASSWORD_TOO_SHORT`                       | The new password is too short. Choose a longer one.                |
| `passwordTooLong`  | `PASSWORD_TOO_LONG`                        | The new password is too long. Choose a shorter one.                |
| `rateLimited`      | 429                                        | Too many attempts. Wait a minute, then try again.                  |
| `failed`           | Any other error, or a request that rejects | The password could not be set. Check the connection and try again. |

Each hook's `messages` option replaces any of them, as for sign-in. `DEFAULT_REQUEST_PASSWORD_RESET_MESSAGES` and `DEFAULT_RESET_PASSWORD_MESSAGES` export the defaults.

## Scripts

Workspace scripts (`build`, `check`, `lint`, `test`, `typecheck`) are run with `nmr`, as [Running scripts](../../README.md#running-scripts) in the root README describes. Run `nmr` from this directory to list this package's scripts.
