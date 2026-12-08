import { createAuthClient } from 'better-auth/react';
import { describe, expectTypeOf, it } from 'vitest';

import type { BetterAuthRequestPasswordResetClient } from '../useBetterAuthRequestPasswordReset.ts';

describe('BetterAuthRequestPasswordResetClient', () => {
  it('accepts a client made by Better Auth', () => {
    const client = createAuthClient({ baseURL: 'http://localhost' });

    expectTypeOf(client).toExtend<BetterAuthRequestPasswordResetClient>();
  });
});
