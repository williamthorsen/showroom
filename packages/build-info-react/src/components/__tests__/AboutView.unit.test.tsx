import type { BuildInfo } from '@williamthorsen/build-info';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AboutView } from '../AboutView.tsx';
import { buildFullBuildInfo, buildMinimalBuildInfo } from '../test-utils/build-info-fixtures.ts';

describe(AboutView, () => {
  it("renders the app's name as a level-2 heading by default", () => {
    const markup = renderToStaticMarkup(<AboutView info={buildMinimalBuildInfo()} appName="Acme Web" />);

    expect(markup).toMatch(/^<div class="build-info-about"><h2 class="build-info-about-heading">Acme Web<\/h2>/);
  });

  it('renders the heading at the level that the consumer sets', () => {
    const markup = renderToStaticMarkup(
      <AboutView info={buildMinimalBuildInfo()} appName="Acme Web" headingLevel={1} />,
    );

    expect(markup).toContain('<h1 class="build-info-about-heading">Acme Web</h1>');
  });

  it('renders the version, commit, build time, and environment in order', () => {
    const markup = renderToStaticMarkup(<AboutView info={buildFullBuildInfo()} appName="Acme Web" />);

    expect(readTerms(markup)).toStrictEqual(['Version', 'Commit', 'Build time', 'Environment']);
    expect(markup).toContain('<dd><span class="build-info-version">v0.7.0</span></dd>');
    expect(markup).toContain(
      '<dd><time class="build-info-time" dateTime="2026-10-08T06:29:41.123Z">2026-10-08 06:29Z</time></dd>',
    );
    expect(markup).toContain('<dd><span class="build-info-environment">preview</span></dd>');
  });

  it('links the short commit when the build records a GitHub repository', () => {
    const markup = renderToStaticMarkup(<AboutView info={buildFullBuildInfo()} appName="Acme Web" />);

    expect(markup).toContain(
      '<a class="build-info-commit" href="https://github.com/acme/web/commit/a59f2f8c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a">a59f2f8</a>',
    );
  });

  it('renders the short commit as text when the build does not record a repository', () => {
    const markup = renderToStaticMarkup(<AboutView info={buildInfoWithoutRepository()} appName="Acme Web" />);

    expect(markup).toContain('<span class="build-info-commit">a59f2f8</span>');
  });

  it('leaves out the commit row when the build does not record a commit', () => {
    const markup = renderToStaticMarkup(<AboutView info={buildMinimalBuildInfo()} appName="Acme Web" />);

    expect(readTerms(markup)).toStrictEqual(['Version', 'Build time', 'Environment']);
    expect(markup).not.toContain('build-info-commit');
  });

  it('leaves out the release notes by default', () => {
    const markup = renderToStaticMarkup(<AboutView info={buildFullBuildInfo()} appName="Acme Web" />);

    expect(markup).not.toContain('build-info-release-notes');
  });

  it('renders the release notes on request, one heading level below the view', () => {
    const markup = renderToStaticMarkup(
      <AboutView info={buildFullBuildInfo()} appName="Acme Web" headingLevel={3} shouldShowReleaseNotes />,
    );

    expect(markup).toContain('</dl><section class="build-info-release-notes">');
    expect(markup).toContain('<h4 class="build-info-release-notes-heading">Features</h4>');
  });

  it('renders nothing for the release notes when the build does not have any', () => {
    const markup = renderToStaticMarkup(
      <AboutView info={buildMinimalBuildInfo()} appName="Acme Web" shouldShowReleaseNotes />,
    );

    expect(markup).not.toContain('build-info-release-notes');
  });

  it("renders the app's own content last", () => {
    const markup = renderToStaticMarkup(
      <AboutView info={buildFullBuildInfo()} appName="Acme Web" shouldShowReleaseNotes>
        <a href="/help">Help</a>
      </AboutView>,
    );

    expect(markup).toMatch(/<\/section><a href="\/help">Help<\/a><\/div>$/);
  });

  it("appends the consumer's class name to the root element", () => {
    const markup = renderToStaticMarkup(
      <AboutView info={buildMinimalBuildInfo()} appName="Acme Web" className="help-about" />,
    );

    expect(markup).toMatch(/^<div class="build-info-about help-about">/);
  });

  it('does not set any styles', () => {
    const markup = renderToStaticMarkup(
      <AboutView info={buildFullBuildInfo()} appName="Acme Web" shouldShowReleaseNotes />,
    );

    expect(markup).not.toContain('style=');
  });
});

// region | Helpers
function buildInfoWithoutRepository(): BuildInfo {
  const { repository: _repository, ...info } = buildFullBuildInfo();
  return info;
}

function readTerms(markup: string): string[] {
  return markup
    .matchAll(/<dt>([^<]*)<\/dt>/g)
    .map((match) => match[1] ?? '')
    .toArray();
}
// endregion | Helpers
