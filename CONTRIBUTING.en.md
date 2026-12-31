# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

## Development

```bash
npm ci
npm run typecheck
npm test
npm run check
npm run format:check
```

## Conventions

- Keep the layer boundaries (`src/config` / `src/domain` /
  `src/platform` / `src/discord`); `npm run check` enforces them.
- Behaviour changes need tests. Command definitions and the DB schema
  are pinned by parity fixtures — if you change them intentionally,
  update `tests/fixtures/` and `docs/parity.en.md` in the same change.
- Commits: English Conventional Commits.
- Never commit `.env`, tokens, or production data.

## Versioning

- Semantic Versioning. Tags are GPG-signed and named `vX.Y.Z` only.
- Record changes under `## [Unreleased]` in `CHANGELOG.md`; on release,
  rename that section to `## [X.Y.Z] - YYYY-MM-DD`.
- Keep every version mention (package definition, README, in-app display,
  tests) in sync with the tag. Never tag a version whose mentions are stale.
- Releases are created from the tag by `.github/workflows/release.yml`,
  which verifies that the tag matches the version definition and that the
  CHANGELOG section exists. Release notes come from that section and state
  whether the version is deployed / verified on real devices.

## Dependency updates

- `package-lock.json` is committed and is the single source of truth.
  Install with `npm ci` only; CI and deployment never use `npm install`,
  so the installed tree always matches the lockfile.
- Dependabot checks npm and GitHub Actions weekly. Minor and patch
  updates are grouped into one pull request; major updates arrive as
  separate pull requests and need a manual review of breaking changes.
- CI runs `npm run audit` (`npm audit --audit-level=high`) against the
  lockfile after `npm ci`. A high or critical advisory fails CI.
- To update manually: create a branch, run `npm update` (or edit
  `package.json` for a major update), then `npm ci`, the test suite,
  and `npm run audit`. Record the change under `## [Unreleased]` in
  `CHANGELOG.md`.
- If an advisory has no fixed version yet, do not silence the audit
  globally. Record the advisory ID, the reason, and the check date in
  the issue or pull request, and re-check it at the next weekly update.
- Rollback: revert the update commit so both `package.json` and
  `package-lock.json` return to the previous state, run `npm ci`, and
  re-run the tests. Redeploying or restarting production is a separate
  step that needs explicit approval.

## Issues and pull requests

- Create one issue per small topic. Split large work into small topics,
  open an issue for each, and link the child issues from the parent issue,
  which keeps only the overall picture.
- As work progresses, add memo comments to the issue at each milestone:
  progress, decisions and their reasons, verification results, and
  remaining work. Before closing an issue, comment the outcome (commits,
  tests/CI, anything unverified) so the issue alone tells the story.
- Use the issue templates (bug report / feature request / task).
  Labels: type `bug` / `enhancement` / `task` / `documentation`,
  priority `priority: high` / `priority: low`,
  state `blocked` / `needs decision`.
- Keep pull requests small and scoped to one issue; link it with
  `Closes #<number>`. Write verification results in the pull request
  and merge only with CI green.
- Commit messages are in English
  [Conventional Commits](https://www.conventionalcommits.org/) format
  and commits are GPG-signed.
- Never write secrets or personal information in issues or pull
  requests; mask them first.
