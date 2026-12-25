# Contributing

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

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
  update `tests/fixtures/` and `docs/parity.md` in the same change.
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
