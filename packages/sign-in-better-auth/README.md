<!-- readme-type: library -->

# @williamthorsen/sign-in-better-auth

Connects a [Better Auth](https://www.better-auth.com) client to the [`sign-in-react`](../sign-in-react/README.md) form: It submits the credentials, maps failures to messages, and reports the pending state.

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

Each sign-in form on Better Auth needs the same glue: reading the fields, calling `signIn.email`, turning an error into a message that names the fix, and blocking a second submit while the first runs. `useBetterAuthSignIn` returns that glue as the `onSubmit`, `error`, and `isPending` props of `SignInForm`; every other prop of the form stays with the app.

`authClient` is a client made by Better Auth's `createAuthClient`, against a server with email-and-password sign-in enabled. The hook reads the form's `email` and `password` fields, which are `SignInForm`'s defaults. React 19 is the only peer dependency (`^19.0.0`).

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

## Scripts

Workspace scripts (`build`, `check`, `lint`, `test`, `typecheck`) are run with `nmr`, as [Running scripts](../../README.md#running-scripts) in the root README describes. Run `nmr` from this directory to list this package's scripts.
