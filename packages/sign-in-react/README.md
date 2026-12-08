<!-- readme-type: library -->

# @williamthorsen/sign-in-react

A React sign-in form and password field for browser apps, styled by one CSS file and independent of any auth service.

<!-- section:release-notes --><!-- /section:release-notes -->

```tsx
import { SignInForm } from '@williamthorsen/sign-in-react';
import '@williamthorsen/sign-in-react/styles.css';

<SignInForm appName="Acme" action="/session" method="post" />;
```

## Why

An app that writes its own sign-in screen tends to leave gaps: The password can't be shown while typing, the screen doesn't name the app, and the reveal control is a text button rather than the customary icon. This package provides one form with those details in place. It renders plain elements and posts natively or through a handler, so an adapter for any auth service can drive it.

React 19 is the only peer dependency (`^19.0.0`).

## SignInForm

`SignInForm` renders the app's name, a heading, an optional error, an identifier field, a password field, any extra fields passed as `children`, and a submit button. Its props, with their defaults, are documented on `SignInFormProps`:

- `appName`: the app's name, shown above the heading
- `heading`: "Sign in"
- `identifier`: an email field (`{ label: 'Email', name: 'email', type: 'email' }`); each key that the prop sets replaces one default, such as `{ label: 'Username', name: 'username', type: 'text' }`
- `error`: a message rendered with `role="alert"`, which names the problem and the fix, such as "The email or password is incorrect. Check both and try again."
- `isPending`: `false`; while `true`, the button reads `pendingLabel`, and a submit is blocked without calling `onSubmit`
- `submitLabel`: "Sign in"
- `pendingLabel`: "Signing in…"

The native `<form>` props pass through. With `action` and `method`, the form posts natively. With `onSubmit`, a handler receives the submit event and reads the fields by their names:

```tsx
function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  void signIn(data.get('email'), data.get('password'));
}
```

## PasswordField

`PasswordField` is a labelled password input with an eye icon toggle at its trailing edge. The toggle is named "Show password" in both states and reports its state through `aria-pressed`; a tooltip with the same text shows on hover and on focus, and Escape hides it. The password is hidden on load and again whenever the field's form submits.

`SignInForm` renders one. A form of its own, such as one that sets a new password, uses it directly: It takes `label` ("Password"), `name` ("password"), `autoComplete` (`current-password`), and the other native `<input>` props except `type`.

```tsx
<PasswordField label="New password" name="newPassword" autoComplete="new-password" required />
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

Workspace scripts (`build`, `check`, `lint`, `test`, `typecheck`) are run with `nmr`, as [Running scripts](../../README.md#running-scripts) in the root README describes. `pnpm run dev` serves a playground that shows the form in its states.
