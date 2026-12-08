import { createAuthClient } from 'better-auth/react';
import { describe, expectTypeOf, it } from 'vitest';

import type { BetterAuthSignInClient } from '../useBetterAuthSignIn.ts';

describe('BetterAuthSignInClient', () => {
  it('accepts a client made by Better Auth', () => {
    const client = createAuthClient({ baseURL: 'http://localhost' });

    expectTypeOf(client).toExtend<BetterAuthSignInClient>();
  });
});
