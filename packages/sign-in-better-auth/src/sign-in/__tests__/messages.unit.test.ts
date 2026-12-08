import { describe, expect, it } from 'vitest';

import { classifySignInFailure, DEFAULT_SIGN_IN_MESSAGES, resolveSignInMessages } from '../messages.ts';

describe(classifySignInFailure, () => {
  it.each([
    { error: { status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' }, expected: 'invalidCredentials' },
    { error: { status: 403, code: 'EMAIL_NOT_VERIFIED' }, expected: 'emailNotVerified' },
    { error: { status: 429 }, expected: 'rateLimited' },
    { error: { status: 500, code: 'INTERNAL_SERVER_ERROR' }, expected: 'failed' },
  ] as const)('classifies status $error.status with code $error.code as $expected', ({ error, expected }) => {
    expect(classifySignInFailure(error)).toBe(expected);
  });

  it.each([
    { status: 401, expected: 'invalidCredentials' },
    { status: 403, expected: 'emailNotVerified' },
  ] as const)('falls back to status $status when the code is unknown', ({ status, expected }) => {
    expect(classifySignInFailure({ status, code: 'SOMETHING_ELSE' })).toBe(expected);
  });

  it('prefers a known code over a conflicting status', () => {
    expect(classifySignInFailure({ status: 401, code: 'EMAIL_NOT_VERIFIED' })).toBe('emailNotVerified');
  });

  it.each([
    { label: 'a thrown TypeError', error: new TypeError('Failed to fetch') },
    { label: 'a string', error: 'boom' },
    { label: 'undefined', error: undefined },
    { label: 'an object without status or code', error: { message: 'unknown' } },
  ])('classifies $label as failed', ({ error }) => {
    expect(classifySignInFailure(error)).toBe('failed');
  });
});

describe(resolveSignInMessages, () => {
  it('returns the defaults without overrides', () => {
    expect(resolveSignInMessages()).toStrictEqual(DEFAULT_SIGN_IN_MESSAGES);
  });

  it('replaces only the overridden kinds, and keeps a default for an undefined override', () => {
    const messages = resolveSignInMessages({ rateLimited: 'Slow down.', failed: undefined });

    expect(messages).toStrictEqual({ ...DEFAULT_SIGN_IN_MESSAGES, rateLimited: 'Slow down.' });
  });
});
