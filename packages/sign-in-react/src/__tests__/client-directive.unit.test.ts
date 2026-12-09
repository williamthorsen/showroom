import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const SRC = path.join(import.meta.dirname, '..');

/** A React hook other than `useId`, which also runs in a server component, or a JSX event-handler attribute. */
const CLIENT_ONLY_API = /\buse(?!Id\b)[A-Z]\w*\(|\bon[A-Z]\w*=\{/;

const DIRECTIVE = /^'use client';\n/;

const MODULES = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file) && !file.split(path.sep).includes('__tests__'))
  .map((file) => ({ file, source: readFileSync(path.join(SRC, file), 'utf8') }));

describe("'use client' directive", () => {
  it('begins exactly the modules that use a client-only React API', () => {
    const clientModules = MODULES.filter(({ source }) => CLIENT_ONLY_API.test(source)).map(({ file }) => file);
    const directiveModules = MODULES.filter(({ source }) => DIRECTIVE.test(source)).map(({ file }) => file);

    expect(clientModules.length).toBeGreaterThan(0);
    expect(directiveModules.toSorted()).toStrictEqual(clientModules.toSorted());
  });
});
