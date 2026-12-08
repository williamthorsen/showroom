import { describe, expect, it } from 'vitest';

import { resolveMessages } from '../resolveMessages.ts';

const KINDS = ['rateLimited', 'failed'] as const;
const DEFAULTS = { rateLimited: 'Wait.', failed: 'Failed.' };

describe(resolveMessages, () => {
  it('returns a copy of the defaults without overrides', () => {
    const messages = resolveMessages(KINDS, DEFAULTS);

    expect(messages).toStrictEqual(DEFAULTS);
    expect(messages).not.toBe(DEFAULTS);
  });

  it('replaces only the overridden kinds, and keeps a default for an undefined override', () => {
    expect(resolveMessages(KINDS, DEFAULTS, { rateLimited: 'Slow down.', failed: undefined })).toStrictEqual({
      rateLimited: 'Slow down.',
      failed: 'Failed.',
    });
  });
});
