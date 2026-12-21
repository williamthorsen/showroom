import type { ReactElement } from 'react';

export interface CommitShaProps {
  shortSha: string;
  href: string | undefined;
}

/** A build's short commit SHA: a link to the commit when its URL is known, and plain text otherwise. */
export function CommitSha({ shortSha, href }: CommitShaProps): ReactElement {
  return href === undefined ? (
    <span className="build-info-commit">{shortSha}</span>
  ) : (
    <a className="build-info-commit" href={href}>
      {shortSha}
    </a>
  );
}
