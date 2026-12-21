import { defineConfig } from '@williamthorsen/release-kit/config';

const config = defineConfig({
  // Include root-only commits, which the default union of package paths excludes.
  project: { paths: ['**'] },

  releaseNotes: {
    shouldInjectIntoReadme: true,
  },

  repoLabels: {
    extends: ['common'],
    labels: {
      'scope:root': { color: '00ff96' },
      'scope:_workspace': { color: '00ff96' },
      'scope:astro': { color: '00ff96', archived: true },
      'scope:build-info-react': { color: '00ff96' },
      'scope:readout': { color: '00ff96' },
      'scope:readout-journal': { color: '00ff96' },
      'scope:readout-react': { color: '00ff96' },
      'scope:sign-in-better-auth': { color: '00ff96' },
      'scope:sign-in-react': { color: '00ff96' },
      'scope:tank': { color: '00ff96' },
      'scope:tank-react': { color: '00ff96' },
      'scope:terminal-react': { color: '00ff96' },
      'scope:tour-react': { color: '00ff96' },
    },
  },

  workspaces: [
    // Excluded until its source moves in from node-monorepo-tools, which still publishes it.
    { dir: 'build-info-react', shouldExclude: true },
  ],

  // Formatting: prettier is auto-detected. Set formatCommand to override.

  // Uncomment to override the default version patterns:
  // versionPatterns: { major: ['!'], minor: ['feat', 'feature'] },

  // Uncomment to add custom work types (merged with defaults):
  // workTypes: { perf: { header: 'Performance' } },
});

export default config;
