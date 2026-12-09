import { type ReactElement, StrictMode, type SubmitEvent, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { RequestPasswordResetForm, ResetPasswordForm, SignInForm } from '../src/index.ts';

import '../styles.css';

const PENDING_MS = 1500;

/** Shows each form in its states. */
function App(): ReactElement {
  return (
    <main>
      <h2>Sign in</h2>
      <PendingDemo />
      <SignInForm
        appName="Acme"
        heading="Sign in to Acme"
        identifier={{ label: 'Username', name: 'username', type: 'text' }}
        error="The username or password is incorrect. Check both and try again."
        onSubmit={preventSubmit}
      />
      <SignInForm
        appName="Acme"
        notice="The password was reset. Sign in with the new one."
        forgotPasswordHref="#forgot-password"
        onSubmit={preventSubmit}
      />
      <SignInForm
        appName="Acme"
        notice="The password was reset. Sign in with the new one."
        error="The email or password is incorrect. Check both and try again."
        onSubmit={preventSubmit}
      />
      <SignInForm appName="Acme" isPending onSubmit={preventSubmit} />
      <SignInForm appName="Acme" heading="Enter the password" identifier={false} onSubmit={preventSubmit} />

      <h2>Request a reset link</h2>
      <RequestDemo />
      <RequestPasswordResetForm appName="Acme" isPending signInHref="#sign-in" onSubmit={preventSubmit} />
      <RequestPasswordResetForm
        appName="Acme"
        error="Too many requests. Wait a minute, then try again."
        signInHref="#sign-in"
        onSubmit={preventSubmit}
      />
      <RequestPasswordResetForm appName="Acme" isSent signInHref="#sign-in" onSubmit={preventSubmit} />

      <h2>Set a new password</h2>
      <ResetPasswordForm appName="Acme" signInHref="#sign-in" navigate={logNavigation} onSubmit={preventSubmit} />
      <ResetPasswordForm appName="Acme" isPending signInHref="#sign-in" onSubmit={preventSubmit} />
      <ResetPasswordForm
        appName="Acme"
        error="This reset link has expired or was already used. Request a new one."
        signInHref="#sign-in"
        onSubmit={preventSubmit}
      />
    </main>
  );
}

// region | Helpers

/** Logs a link's href, standing in for a router's navigate. */
function logNavigation(href: string): void {
  console.info(`navigate(${href})`);
}

/** A sign-in form whose submit stays pending for a moment, with a forgot-password link that goes through a router. */
function PendingDemo(): ReactElement {
  const [isPending, setIsPending] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    setIsPending(true);
    setTimeout(() => setIsPending(false), PENDING_MS);
  }

  return (
    <SignInForm
      appName="Acme"
      isPending={isPending}
      forgotPasswordHref="#forgot-password"
      navigate={logNavigation}
      onSubmit={handleSubmit}
    >
      <label>
        <input type="checkbox" name="remember" /> Remember this device
      </label>
    </SignInForm>
  );
}

/** Stops a form's native post, so that a submit stays on the playground. */
function preventSubmit(event: SubmitEvent<HTMLFormElement>): void {
  event.preventDefault();
}

/** A request form that stays pending for a moment, then shows its sent state. */
function RequestDemo(): ReactElement {
  const [isPending, setIsPending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    setIsPending(true);
    setTimeout(() => {
      setIsPending(false);
      setIsSent(true);
    }, PENDING_MS);
  }

  return (
    <RequestPasswordResetForm
      appName="Acme"
      isPending={isPending}
      isSent={isSent}
      signInHref="#sign-in"
      navigate={logNavigation}
      onSubmit={handleSubmit}
    />
  );
}

// endregion | Helpers

const root = document.querySelector('#root');
if (root === null) throw new Error('The playground needs a #root element');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
