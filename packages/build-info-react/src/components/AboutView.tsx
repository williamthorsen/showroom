import { type BuildInfo, getBuildLabelParts, getCommitUrl } from '@williamthorsen/build-info';
import type { ReactElement, ReactNode } from 'react';

import { CommitSha } from './CommitSha.tsx';
import { joinClassNames } from './joinClassNames.ts';
import { type HeadingLevel, ReleaseNotes } from './ReleaseNotes.tsx';

/** The level of the About view's heading. Its release-notes headings take the level below. */
export type AboutHeadingLevel = 1 | 2 | 3 | 4 | 5;

export interface AboutViewProps {
  info: BuildInfo;
  /** The heading's content: the app's name as a reader knows it, rather than its package name. */
  appName: ReactNode;
  /** The level of the heading, so that it fits the outline of its container. Defaults to 2. */
  headingLevel?: AboutHeadingLevel | undefined;
  /** Shows the build's release notes after its facts, when it has any. Defaults to `false`. */
  shouldShowReleaseNotes?: boolean | undefined;
  /** The app's own content, such as a help link or an attribution, rendered last. */
  children?: ReactNode;
  /** Appended to the root element's `build-info-about` class. */
  className?: string | undefined;
}

const RELEASE_NOTES_HEADING_LEVELS: Record<AboutHeadingLevel, HeadingLevel> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

/**
 * The content of an app's About view: the app's name as a heading, the build's version, commit, build time, and
 * environment, and optionally its release notes, followed by the app's own content. The app supplies the container.
 */
export function AboutView({
  info,
  appName,
  headingLevel = 2,
  shouldShowReleaseNotes = false,
  children,
  className,
}: AboutViewProps): ReactElement {
  const { version, shortSha, time, environment } = getBuildLabelParts(info);
  const Heading = `h${headingLevel}` as const;

  return (
    <div className={joinClassNames('build-info-about', className)}>
      <Heading className="build-info-about-heading">{appName}</Heading>
      <dl className="build-info-about-facts">
        <div className="build-info-about-fact">
          <dt>Version</dt>
          <dd>
            <span className="build-info-version">{version}</span>
          </dd>
        </div>
        {shortSha !== undefined && (
          <div className="build-info-about-fact">
            <dt>Commit</dt>
            <dd>
              <CommitSha shortSha={shortSha} href={getCommitUrl(info)} />
            </dd>
          </div>
        )}
        <div className="build-info-about-fact">
          <dt>Build time</dt>
          <dd>
            <time className="build-info-time" dateTime={info.buildTime}>
              {time}
            </time>
          </dd>
        </div>
        <div className="build-info-about-fact">
          <dt>Environment</dt>
          <dd>
            <span className="build-info-environment">{environment}</span>
          </dd>
        </div>
      </dl>
      {shouldShowReleaseNotes && (
        <ReleaseNotes notes={info.releaseNotes} headingLevel={RELEASE_NOTES_HEADING_LEVELS[headingLevel]} />
      )}
      {children}
    </div>
  );
}
