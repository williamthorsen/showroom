import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const STYLES = readFileSync(path.join(import.meta.dirname, '../../styles.css'), 'utf8');

const MOTION_QUERY = /@media\s*\(prefers-reduced-motion:\s*no-preference\)/;
const DARK_QUERY = /@media\s*\(prefers-color-scheme:\s*dark\)/;

/** Text tokens set on the form's surface, which WCAG SC 1.4.3 holds to 4.5:1. */
const TEXT_ON_SURFACE = ['--sign-in-accent', '--sign-in-accent-hover', '--sign-in-text', '--sign-in-text-secondary'];

/** Text tokens of the tinted message boxes, each paired with the surface on which the box sets it. */
const TEXT_ON_TINT = [
  { text: '--sign-in-danger', surface: '--sign-in-danger-surface' },
  { text: '--sign-in-info', surface: '--sign-in-info-surface' },
];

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

  describe.each([
    { theme: 'light', isDark: false },
    { theme: 'dark', isDark: true },
  ])('in the $theme theme', ({ isDark }) => {
    const tokens = readThemeTokens(isDark);

    it.each(TEXT_ON_SURFACE)('gives %s at least 4.5:1 against --sign-in-surface', (token) => {
      expect(computeContrast(readToken(tokens, token), readToken(tokens, '--sign-in-surface'))).toBeGreaterThanOrEqual(
        4.5,
      );
    });

    it.each(TEXT_ON_TINT)('gives $text at least 4.5:1 against $surface', ({ text, surface }) => {
      expect(computeContrast(readToken(tokens, text), readToken(tokens, surface))).toBeGreaterThanOrEqual(4.5);
    });

    it('gives the focus outline at least 3:1 against --sign-in-surface', () => {
      expect(
        computeContrast(readToken(tokens, '--sign-in-focus'), readToken(tokens, '--sign-in-surface')),
      ).toBeGreaterThanOrEqual(3);
    });
  });
});

// region | Helpers

/** Returns the WCAG contrast ratio of two `#rrggbb` colours. */
function computeContrast(foreground: string, background: string): number {
  const [lighter, darker] = [computeLuminance(foreground), computeLuminance(background)].toSorted((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

/** Returns the WCAG relative luminance of a `#rrggbb` colour. */
function computeLuminance(hex: string): number {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  if (match === null) throw new Error(`Not a #rrggbb colour: ${hex}`);
  const [red, green, blue] = match.slice(1).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255;
    return channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
}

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

/** Returns the value of a custom property, failing when the theme does not declare it. */
function readToken(tokens: ReadonlyMap<string, string>, name: string): string {
  const value = tokens.get(name);
  if (value === undefined) throw new Error(`The theme does not declare ${name}`);
  return value;
}

/** Returns the custom properties declared on `:root` for the light theme, or overlaid by the dark query. */
function readThemeTokens(isDark: boolean): ReadonlyMap<string, string> {
  const tokens = new Map<string, string>();
  for (const { property, value, context } of parseDeclarations(STYLES)) {
    if (!property.startsWith('--') || context.at(-1) !== ':root') continue;
    const isInDarkQuery = context.length === 2 && DARK_QUERY.test(context[0] ?? '');
    if (context.length === 1 || (isDark && isInDarkQuery)) tokens.set(property, value);
  }
  return tokens;
}

// endregion | Helpers
