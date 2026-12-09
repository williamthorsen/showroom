<!-- readme-type: library -->

# @williamthorsen/sign-in-react

React sign-in and password-reset forms and a password field for browser apps, styled by one CSS file and independent of any auth service.

<!-- section:release-notes --><!-- /section:release-notes -->

```tsx
import { SignInForm } from '@williamthorsen/sign-in-react';
import '@williamthorsen/sign-in-react/styles.css';

<SignInForm appName="Acme" action="/session" method="post" />;
```

## Why

An app that writes its own sign-in screen tends to leave gaps: The password can't be shown while typing, the screen doesn't name the app, and the reveal control is a text button rather than the customary icon. This package provides a sign-in form with those details in place, and the two forms that reset a forgotten password. They render plain elements and post natively or through a handler, so an adapter for any auth service can drive them.

React 19 is the only peer dependency (`^19.0.0`). The forms render in a React Server Component; `navigate` and `onSubmit` are functions, so they need a client component as the parent.

## SignInForm

`SignInForm` renders the app's name, a heading, an optional error, an optional notice, an optional identifier field, a password field, any extra fields passed as `children`, and a submit button. Its props, with their defaults, are documented on `SignInFormProps`:

- `appName`: the app's name, shown above the heading
- `heading`: "Sign in"
- `identifier`: an email field (`{ label: 'Email', name: 'email', type: 'email' }`); each key that the prop sets replaces one default, such as `{ label: 'Username', name: 'username', type: 'text' }`; `false` omits the field, for an app that signs in with a password alone
- `error`: a message rendered with `role="alert"`, which names the problem and the fix, such as "The email or password is incorrect. Check both and try again."
- `notice`: a status that is not an error, rendered with `role="status"` above the fields, such as "The password was reset. Sign in with the new one."; when `error` is also set, both render
- `isPending`: `false`; while `true`, the button reads `pendingLabel`, and a submit is blocked without calling `onSubmit`
- `submitLabel`: "Sign in"
- `pendingLabel`: "Signing in…"
- `forgotPasswordHref`: the address of the app's password-reset request page; when set, a "Forgot password?" link (`forgotPasswordLabel`) sits under the password field
- `navigate`: see [Links and routers](#links-and-routers)

The native `<form>` props pass through. With `action` and `method`, the form posts natively. With `onSubmit`, a handler receives the submit event and reads the fields by their names:

```tsx
function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  void signIn(data.get('email'), data.get('password'));
}
```

## Password reset

Recovery takes two forms. Both take `appName`, `heading`, `error`, `isPending`, `submitLabel`, `pendingLabel`, `navigate`, extra fields as `children`, and the native `<form>` props as `SignInForm` does, and `signInHref` for a "Back to sign in" link (`signInLabel`).

`RequestPasswordResetForm` asks for the account's identifier, which `identifier` overrides as on `SignInForm` but cannot omit, and submits it to request a reset link. While `isSent` is `true`, a status message (`sentMessage`) replaces the field and the button. The default message does not say whether an account uses the address, so that the form does not reveal which addresses have accounts.

```tsx
<RequestPasswordResetForm appName="Acme" isSent={isSent} signInHref="/sign-in" onSubmit={handleRequest} />
```

`ResetPasswordForm`, opened from the emailed link, sets the new password. Its one field is named `newPassword`, and `minLength` (8) is stated under the field and checked by the browser before submit. It does not ask for the password twice, because the field's toggle shows what was typed. A form that posts natively carries the reset token as a hidden field among its children.

```tsx
<ResetPasswordForm appName="Acme" minLength={12} signInHref="/sign-in" action="/reset-password" method="post">
  <input type="hidden" name="token" value={token} />
</ResetPasswordForm>
```

The sign-in page to which a completed reset returns can confirm the reset through `SignInForm`'s `notice`.

## Links and routers

Every link that a form renders is a plain `<a href>`, so that opening it in a new tab and server rendering work. In an app with a client-side router, pass the router's navigation function as `navigate`: A plain left-click then calls it with the link's href rather than loading the page, and a click with a modifier key keeps the browser's behaviour.

```tsx
const navigate = useNavigate(); // React Router
<SignInForm appName="Acme" forgotPasswordHref="/forgot-password" navigate={navigate} onSubmit={handleSubmit} />;
```

## PasswordField

`PasswordField` is a labelled password input with an eye icon toggle at its trailing edge. The toggle is named "Show password" in both states and reports its state through `aria-pressed`; a tooltip with the same text shows on hover and on focus, and Escape hides it. The password is hidden on load and again whenever the field's form submits.

Each form of the package renders one. A form of its own uses it directly: It takes `label` ("Password"), `name` ("password"), `autoComplete` (`current-password`), `description`, which renders helper text under the input as its accessible description, and the other native `<input>` props except `type`.

```tsx
<PasswordField label="New password" name="newPassword" autoComplete="new-password" description="At least 12 characters." minLength={12} required />
```

## Theming

`styles.css` declares the colours, radii, and the form's width (`--sign-in-width`) as custom properties on `:root`, with a dark set under `prefers-color-scheme: dark`. The properties, all prefixed `--sign-in-`, are declared at the top of `styles.css`. Override them to theme the form:

```css
:root {
  --sign-in-accent: #6f42c1;
  --sign-in-accent-hover: #59359a;
  --sign-in-focus: #6f42c1;
}
```

The default colours meet WCAG 2.2 AA contrast in both themes, and an override needs to meet the same floors. Every class that the components render begins with `sign-in-`.

## Scripts

Workspace scripts (`build`, `check`, `lint`, `test`, `typecheck`) are run with `nmr`, as [Running scripts](../../README.md#running-scripts) in the root README describes. `pnpm run dev` serves a playground that shows each form in its states.
