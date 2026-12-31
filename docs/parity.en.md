# Parity checklist (v1.0.0 -> v2.0.0)

[English](parity.en.md) | [日本語](parity.md)

How fixtures were made: the previous version was built in a scratch copy,
`allCommands.map(c => c.toJSON())` was dumped to
`tests/fixtures/commands.json`, and a fresh store's `sqlite_master`
(type/name/sql, whitespace-normalized) to `tests/fixtures/schema.json`.
`tests/parity.test.ts` deep-compares both on every test run.

## Machine-checked

- [x] All 13 slash commands — names, descriptions, options, choices,
  required flags, default member permissions
  (`welcome autorole rank leaderboard level game mod poll recruit timer
  watching ping help`): identical JSON.
- [x] SQLite schema (14 tables incl. `sqlite_sequence` + 4 indexes):
  identical; an existing `data/mabusaba.db` opens unconverted. The
  legacy single-autorole table migration is kept and covered by the
  ported store tests.

## Ported tests (behaviour pinned by the previous test suite)

- [x] XP/level math, duration/time parsing, janken/slot, number-game
  cooldown (`tests/util.test.ts`)
- [x] Store CRUD + legacy autorole migration (`tests/store.test.ts`)
- [x] Presence cycle text/timing (`tests/presence-cycle.test.ts`)
- [x] READY watchdog (`tests/watchdog.test.ts`)

## Preserved by construction (handler bodies moved, not rewritten)

- [x] Welcome message rendering (`{user}` `{server}` `{count}`), autorole
  bulk-then-individual retry, max 10 per guild
- [x] Message XP 15–25 / 60 s cooldown, level-up message + reward roles
- [x] Mini-games incl. number game (1–100, 10 attempts, 30 min TTL,
  +30 XP with 10 min cooldown)
- [x] Moderation: warn/timeout/untimeout/kick/ban/unban/clear/mod-log,
  permission + role-hierarchy checks, spam thresholds (6 msgs/5 s or
  5 identical/10 s -> 10 min timeout + bulk delete + mod log)
- [x] Polls (button vote, changeable, auto-close), recruits (capacity,
  start-time close, >24.8 d split scheduling), timers (persisted,
  rescheduled on startup, owner-only cancel)
- [x] `/watching` stored-text compatibility, presence cycle format
- [x] Command overwrite sync / clear tools (PUT replace + verify)
- [x] Japanese user-facing strings, embed colours/footer default
  (`EMBED_FOOTER_TEXT` can override), help/ping text
- [x] Old env names (`DISCORD_TOKEN`, `DISCORD_APPLICATION_ID`,
  `DATA_DIR`, `WATCHING_TEXT`, `DISCORD_GUILD_ID(S)`) keep working

## Intentional differences (safe defaults / public-ready)

- Privileged intents are opt-in: `ENABLE_GUILD_MEMBERS_INTENT`,
  `ENABLE_MESSAGE_CONTENT_INTENT` (default off). Without them, welcome/
  autorole do not fire and same-content spam detection cannot fire.
- Moderation is opt-in: `MODERATION_ENABLED` (default off). `/mod`
  replies that the feature is disabled; automatic spam timeout is off.
  Migration: set all three to `true` for previous behaviour.
- `GuildVoiceStates` intent dropped (no feature used voice state).
- Logs are structured JSON lines (`LOG_LEVEL`); log message texts are
  otherwise unchanged apart from dropped `[mabusaba]` prefixes.
- Config typo detection: unknown variables with known prefixes fail fast.
- Graceful shutdown also destroys the Discord client; login failure and
  missing token exit non-zero with a clear message and send nothing.
