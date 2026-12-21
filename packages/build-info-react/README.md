<!-- readme-type: library -->

# @williamthorsen/build-info-react

React components that show which build an app is: its one-line label, a link to its commit, its release notes, and the content of its About view.

<!-- section:release-notes --><!-- /section:release-notes -->

## Installation

```bash
pnpm add @williamthorsen/build-info-react @williamthorsen/build-info
```

## Usage

```tsx
import { parseBuildInfo } from '@williamthorsen/build-info';
import { BuildInfoDisplay } from '@williamthorsen/build-info-react';

<BuildInfoDisplay info={parseBuildInfo(process.env.BUILD_INFO)} />;
```

An About view inside the app's own popover:

```tsx
import { parseBuildInfo } from '@williamthorsen/build-info';
import { AboutView } from '@williamthorsen/build-info-react';

<>
  <button aria-label="Help" popoverTarget="about">?</button>
  <div id="about" popover="auto">
    <AboutView info={parseBuildInfo(process.env.BUILD_INFO)} appName="Acme Web">
      <a href="/help">Help</a>
    </AboutView>
  </div>
</>;
```

The components do not use hooks, context, or `'use client'`, so they work as Next.js server and client components alike. [`@williamthorsen/build-info`](https://github.com/williamthorsen/node-monorepo-tools/tree/main/packages/build-info#readme) describes how to collect the `BuildInfo` at build time.

## Components

- **`AboutView`:** The content of an About view: the app's name as a heading, then the version, the short commit, the build time, and the environment as a description list, then the app's own `children`. The commit row is left out when the build does not record a commit, and the short SHA links to the commit as in `BuildLabel`. With `shouldShowReleaseNotes`, the release notes follow the facts, with headings one level below the view's. The app supplies the container, such as a popover, a dialog, or a page. Props: `info`, `appName`, `headingLevel` (1–5, default 2), `shouldShowReleaseNotes`, `children`, `className`.
- **`BuildInfoDisplay`:** The label followed by the release notes. Props: `info`, `headingLevel`, `shouldShowEnvironment`, `className`.
- **`BuildLabel`:** The label, such as `v0.7.0 · a59f2f8 · 2026-10-08 06:29Z`. The short SHA links to the commit when the build records a GitHub repository, and the build time is a `<time>` element. With `shouldShowEnvironment`, the label ends with the build's environment, such as `· production`. Props: `info`, `shouldShowEnvironment`, `className`.
- **`ReleaseNotes`:** Each section of the notes as a heading and a list of its items. Notes that are not divided into sections render as their raw markdown in a `<pre>`, and missing notes render nothing. Props: `notes`, `headingLevel` (2–6, default 3), `className`.

A `className` prop adds to the root element's own class rather than replacing it.

## Styling

The components do not set any styles. Target these classes:

| Class                               | Element                                                                                         |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `build-info`                        | Root of `BuildInfoDisplay`                                                                      |
| `build-info-about`                  | Root of `AboutView`                                                                             |
| `build-info-about-heading`          | The heading of `AboutView`                                                                      |
| `build-info-about-facts`            | The `<dl>` of the build's facts                                                                 |
| `build-info-about-fact`             | One fact's `<div>`, containing its `<dt>` and `<dd>`                                            |
| `build-info-label`                  | Root of `BuildLabel`                                                                            |
| `build-info-version`                | The version                                                                                     |
| `build-info-commit`                 | The short SHA: a link, or a span when the commit doesn't have a URL                             |
| `build-info-time`                   | The build time                                                                                  |
| `build-info-environment`            | The environment: always in `AboutView`, and in `BuildLabel` when `shouldShowEnvironment` is set |
| `build-info-release-notes`          | Root of `ReleaseNotes`                                                                          |
| `build-info-release-notes-section`  | One section                                                                                     |
| `build-info-release-notes-heading`  | A section's heading                                                                             |
| `build-info-release-notes-items`    | A section's list                                                                                |
| `build-info-release-notes-item`     | One item                                                                                        |
| `build-info-release-notes-markdown` | The `<pre>` of notes without sections                                                           |

Styles that set text colour or size should keep it readable: a contrast ratio of at least 4.5:1 against the background (3:1 for large text), and a size of at least 12px for the label and 14px for the notes.

## React Native

The components render DOM elements, which React Native does not have. In a React Native app, render `formatBuildLabel(info)` and link `getCommitUrl(info)` from `@williamthorsen/build-info` directly.

## Earlier releases

Releases up to 0.2.4 were published from node-monorepo-tools, and [its changelog](https://github.com/williamthorsen/node-monorepo-tools/blob/main/packages/build-info-react/CHANGELOG.md) records them.
