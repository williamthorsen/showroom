# Starting a package from the scaffold

`packages/_workspace` is the scaffold for a new package. A copy keeps the scaffold's identity until every item below is changed, and nothing checks most of them. The exception is `src/__tests__/template.unit.test.ts`: In a copy, that test fails until the package's `name` and README title both change.

In the steps below, `<template>` is `packages/_workspace` and `<target>` is `packages/<dir>`, where `<dir>` is the new package's directory name.

## Copy the directory

From the repo root, copy the scaffold's committed files into the target:

```shell
mkdir -p <target>
git archive --format=tar HEAD:<template> | tar --extract --directory <target> --exclude CHANGELOG.md --exclude .meta
```

`git archive` copies only what the scaffold commits, so gitignored output such as `node_modules/`, `coverage/`, and `dist/` stays behind. `tar` writes into `<target>` whether or not it already exists, so the copy never nests a second directory inside it. The scaffold's `CHANGELOG.md` and `.meta/changelog.json` stay behind too, because they record the scaffold's own releases; release-kit writes new ones on the first release.

The directory name is the workspace's scope, whichever directory contains it: Commit titles name it (`<dir>|feat: …`), and so do its `scope:<dir>` label and its entry in `.meta/label-map.json`.

## In the workspace

- **`package.json`:**
  - `name`: release-kit derives the workspace's release tags from it, as `<name>-v<version>`.
  - `description` and `keywords`.
  - `version`: Set it to `0.0.0`. release-kit bumps from this value on the workspace's first release.
- **`README.md`:** Replace the title and the opening sentence.

Then run `pnpm install`, which adds the workspace to `pnpm-lock.yaml`. `pnpm-workspace.yaml` already declares `packages/*`.

## In the repo

### Labels

Each workspace has a `scope:<dir>` label, which pull requests and issues take. Two files that reach GitHub are generated, so add the label to the one authored file and regenerate the others:

1. **Authored:** In `.config/release-kit.config.ts`, add `'scope:<dir>': { color: '00ff96' }` to `repoLabels.labels`. A scope label does not take a `description`, so that GitHub groups the scope labels compactly; release-kit's readyup kit reports one that does.
2. **Generated:** `pnpm exec release-kit sync-labels generate` rewrites `.github/labels.yaml` from that config. `pnpm exec release-kit sync-labels generate --check` fails while the file is stale.
3. **Generated:** `pnpm exec codeassembly generate label-map --force` rewrites `.meta/label-map.json`, taking a scope from each workspace that the `pnpm-workspace.yaml` globs match, named by its directory, plus `root`. Without `--force`, it refuses to replace the existing file.

The labels reach GitHub when the change merges to `main`: `.github/workflows/sync-labels.yaml` applies `.github/labels.yaml`. On the pull request, the workflow's check job logs the label changes that the merge will make. `pnpm exec release-kit sync-labels sync` runs the same workflow by hand.

### Workspace lists

Add the workspace to the list in the root `README.md` ("Packages") and in `AGENTS.md` ("Project structure").

## Check for leftovers

Search the new directory for the scaffold's package name, which appears wherever the copy still identifies as the scaffold:

```shell
git grep --untracked --line-number 'showroom-workspace-template' -- '<target>'
```

A match in `src/__tests__/template.unit.test.ts` is expected, because that test compares the package's `name` against the scaffold's.

## A package already published from another repository

A package that moves here keeps its name, its version history on npm, and a trusted publisher that points at the other repository's workflow. Follow the steps above, with these differences, in this order.

### Scaffold it excluded

Scaffold the workspace before its source arrives, and keep it out of release processing until then: Keep `private: true` from the scaffold, and add `{ dir: '<dir>', shouldExclude: true }` to `workspaces` in `.config/release-kit.config.ts`. `private` alone does not suffice, because release-kit still tags a private workspace and writes its changelog ([Publishing](https://github.com/williamthorsen/node-monorepo-tools/blob/main/packages/release-kit/docs/publishing.md#publishability-filter)).

### Continue from the published version

Set `version` to the package's `latest` version on npm, rather than `0.0.0`, and check it again when the source arrives. Because this repository's changelogs do not record that version, release-kit bumps from it on the first release here.

Leave the other repository's `CHANGELOG.md` and `.meta/changelog.json` behind, and link to them from the README. A changelog that records the current version makes `prepare` stop until that version's tag exists here ([Adopting release-kit in a repo with untagged releases](https://github.com/williamthorsen/node-monorepo-tools/blob/main/packages/release-kit/docs/releasing.md#adopting-release-kit-in-a-repo-with-untagged-releases)), and pushing that tag starts `.github/workflows/publish.yaml` for a version that npm already has.

### Move the trusted publisher

npm keeps one trusted-publisher configuration per package, so this repository's `publish.yaml` replaces the other repository's workflow rather than joining it: `npm trust list <name>` gives the existing configuration's ID, `npm trust revoke --id <id> <name>` removes it, and `npm trust github <name> --repo williamthorsen/showroom --file publish.yaml` creates the new one ([Managing trusted publisher configurations](https://docs.npmjs.com/trusted-publishers#managing-trusted-publisher-configurations)). Each command needs an npm login with two-factor authentication.

### Close the gap in publishing

Neither repository can publish between the revoke and the create, and the other repository cannot publish at all once the create succeeds. Order the move so that every release falls outside both periods:

1. Make the last release from the other repository.
2. Retire the package there: Remove its workspace and add it to `retiredPackages` in that repository's release-kit config ([`RetiredPackage`](https://github.com/williamthorsen/node-monorepo-tools/blob/main/packages/release-kit/docs/configuration.md#retiredpackage)).
3. Move the trusted publisher.
4. Here, add the source, remove the `shouldExclude` entry and `private: true`, and release.
