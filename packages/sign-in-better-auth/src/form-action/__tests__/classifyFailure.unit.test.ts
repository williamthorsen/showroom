import { describe, expect, it } from 'vitest';

import { classifyFailure } from '../classifyFailure.ts';

const BY_CODE: ReadonlyMap<string, 'invalidToken' | 'rateLimited'> = new Map([['INVALID_TOKEN', 'invalidToken']]);
const BY_STATUS: ReadonlyMap<number, 'invalidToken' | 'rateLimited'> = new Map([[429, 'rateLimited']]);

describe(classifyFailure, () => {
  it('classifies by a known code', () => {
    expect(classifyFailure({ status: 400, code: 'INVALID_TOKEN' }, BY_CODE, BY_STATUS)).toBe('invalidToken');
  });

  it('falls back to a known status when the code is unknown', () => {
    expect(classifyFailure({ status: 429, code: 'SOMETHING_ELSE' }, BY_CODE, BY_STATUS)).toBe('rateLimited');
  });

  it('prefers a known code over a conflicting status', () => {
    expect(classifyFailure({ status: 429, code: 'INVALID_TOKEN' }, BY_CODE, BY_STATUS)).toBe('invalidToken');
  });

  it.each([
    { label: 'an unknown code and status', error: { status: 400, code: 'SOMETHING_ELSE' } },
    { label: 'a thrown TypeError', error: new TypeError('Failed to fetch') },
    { label: 'a string', error: 'boom' },
    { label: 'null', error: null },
  ])('classifies $label as failed', ({ error }) => {
    expect(classifyFailure(error, BY_CODE, BY_STATUS)).toBe('failed');
  });
});
