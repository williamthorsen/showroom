import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const STYLES = readFileSync(path.join(import.meta.dirname, '../../styles.css'), 'utf8');

const MOTION_QUERY = /@media\s*\(prefers-reduced-motion:\s*no-preference\)/;

describe('styles.css', () => {
  it('declares every animation and transition inside the no-preference motion query', () => {
    const outside = parseDeclarations(STYLES).filter(
      ({ property, context }) =>
        /^(animation|transition)/.test(property) && context.every((prelude) => !MOTION_QUERY.test(prelude)),
    );

    expect(outside).toStrictEqual([]);
  });

  it('prefixes every class with `sign-in-`', () => {
    const classes = parseDeclarations(STYLES)
      .flatMap(({ context }) => context)
      .filter((prelude) => !prelude.startsWith('@'))
      .flatMap((selector) =>
        selector
          .matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)
          .map((match) => match[1] ?? '')
          .toArray(),
      );

    expect(classes.length).toBeGreaterThan(0);
    expect(classes.filter((name) => !name.startsWith('sign-in-'))).toStrictEqual([]);
  });
});

// region | Helpers

interface Declaration {
  property: string;
  value: string;
  /** The preludes of the blocks that enclose the declaration, outermost first. */
  context: readonly string[];
}

/** Lists each declaration with the preludes of its enclosing blocks, by a scan of brace depth. */
function parseDeclarations(css: string): Declaration[] {
  const source = css.replaceAll(/\/\*[\s\S]*?\*\//g, '');
  const declarations: Declaration[] = [];
  const context: string[] = [];
  let buffer = '';
  for (const character of source) {
    if (character === '{') {
      context.push(buffer.trim());
      buffer = '';
    } else if (character === '}' || character === ';') {
      const match = /^\s*([-\w]+)\s*:([\s\S]*)$/.exec(buffer);
      if (match?.[1] !== undefined) {
        declarations.push({ property: match[1], value: (match[2] ?? '').trim(), context: [...context] });
      }
      buffer = '';
      if (character === '}') context.pop();
    } else {
      buffer += character;
    }
  }
  return declarations;
}

// endregion | Helpers
