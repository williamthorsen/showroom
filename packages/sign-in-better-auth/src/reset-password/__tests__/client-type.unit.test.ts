import { createAuthClient } from 'better-auth/react';
import { describe, expectTypeOf, it } from 'vitest';

import type { BetterAuthResetPasswordClient } from '../useBetterAuthResetPassword.ts';

describe('BetterAuthResetPasswordClient', () => {
  it('accepts a client made by Better Auth', () => {
    const client = createAuthClient({ baseURL: 'http://localhost' });

    expectTypeOf(client).toExtend<BetterAuthResetPasswordClient>();
  });
});
