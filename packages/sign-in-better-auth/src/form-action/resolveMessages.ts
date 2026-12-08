import type { ReactNode } from 'react';

/** Returns the default messages with each defined override in place of its default. */
export function resolveMessages<K extends string>(
  kinds: readonly K[],
  defaults: Record<K, ReactNode>,
  overrides: Partial<Record<K, ReactNode | undefined>> = {},
): Record<K, ReactNode> {
  const messages = { ...defaults };
  for (const kind of kinds) {
    const override = overrides[kind];
    if (override !== undefined) messages[kind] = override;
  }
  return messages;
}
