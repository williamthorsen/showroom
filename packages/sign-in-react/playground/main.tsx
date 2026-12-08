import { type ReactElement, StrictMode, type SubmitEvent, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { SignInForm } from '../src/index.ts';

import '../styles.css';

const PENDING_MS = 1500;

/** Shows the form in its default, error, and pending states. */
function App(): ReactElement {
  return (
    <main>
      <PendingDemo />
      <SignInForm
        appName="Acme"
        heading="Sign in to Acme"
        identifier={{ label: 'Username', name: 'username', type: 'text' }}
        error="The username or password is incorrect. Check both and try again."
        onSubmit={(event) => event.preventDefault()}
      />
      <SignInForm appName="Acme" isPending onSubmit={(event) => event.preventDefault()} />
    </main>
  );
}

// region | Helpers

/** A form whose submit stays pending for a moment, so that the pending state and the hidden password can be seen. */
function PendingDemo(): ReactElement {
  const [isPending, setIsPending] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    setIsPending(true);
    setTimeout(() => setIsPending(false), PENDING_MS);
  }

  return (
    <SignInForm appName="Acme" isPending={isPending} onSubmit={handleSubmit}>
      <label>
        <input type="checkbox" name="remember" /> Remember this device
      </label>
    </SignInForm>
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
