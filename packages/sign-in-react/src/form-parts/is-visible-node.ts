import type { ReactNode } from 'react';

/** Reports whether React renders anything for the node, so that an empty message does not draw an empty box. */
export function isVisibleNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && typeof node !== 'boolean' && node !== '';
}
