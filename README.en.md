# mabubot

[日本語](README.md) | [English](README.en.md)

Discord bot: welcome messages, auto-roles, levels/XP, mini-games, moderation,
polls, recruitment and timers.

A standalone Discord bot built with TypeScript + discord.js v14 /
Node.js >= 22.13.0 and < 27 (the lower bound where `node:sqlite` works
without a flag; the pinned development version is in `.node-version`) /
SQLite (`node:sqlite`, no native dependencies). It does not connect to other
bots. The bot's user-facing messages are in Japanese.

## Features

- Welcome messages and auto-roles (on join, up to 10 per guild)
- Levels and XP (15-25 XP per message, 60-second cooldown, reward roles)
- Mini-games (rock-paper-scissors, coin toss, slots, number guessing;
  XP for winning)
- Moderation (warn, timeout, kick, ban, bulk delete, logs, automatic
  timeout for spam) — opt-in required
- Button polls, recruitment posts (with automatic closing), and timers
  (rescheduled after restarts)
- Presence cycle (alternating uptime and current time every minute)

Commands: `/welcome` `/autorole` `/rank` `/leaderboard` `/level` `/game`
`/mod` `/poll` `/recruit` `/timer` `/watching` `/ping` `/help` (13 in total).
See `/help` and [docs/parity.md](docs/parity.en.md) for details of each command.
Replies are ephemeral embeds by default.

## Quick start

```bash
npm ci
npm run build
cp .env.example .env   # set DISCORD_TOKEN / DISCORD_APPLICATION_ID etc.
set -a; source .env; set +a
npm run sync:commands  # overwrite-sync slash commands (first time / on change)
npm start
```

`.env` is not loaded automatically (no dotenv dependency). Export it as
above, or use the templates in `deploy/` (pm2 / systemd). Running
`npm start` without a token prints a configuration error and exits without
sending anything.

Command sync is performed only by `sync:commands`, not at bot startup
(full-replacement PUT plus verification). To delete all old commands, use
`npm run clear:commands`.

## Environment variables

| Variable                               | Required | Description                                                                             |
| -------------------------------------- | -------- | --------------------------------------------------------------------------------------- |
| `DISCORD_TOKEN`                        | Yes      | Discord bot token                                                                       |
| `DISCORD_APPLICATION_ID`               | Partial  | Application ID. Required for command sync/deletion, not at startup                      |
| `DATA_DIR`                             | No       | SQLite directory. Default `./data` (`data/mabusaba.db`)                                 |
| `LOG_LEVEL`                            | No       | `debug`/`info`/`warn`/`error`. Default `info`                                           |
| `ENABLE_GUILD_MEMBERS_INTENT`          | No       | Privileged intent opt-in. Needed for welcome/auto-roles. Default `false`                |
| `ENABLE_MESSAGE_CONTENT_INTENT`        | No       | Privileged intent opt-in. Needed to detect repeated identical messages. Default `false` |
| `MODERATION_ENABLED`                   | No       | Opt-in for `/mod` and automatic timeouts. Default `false`                               |
| `WATCHING_TEXT`                        | No       | Custom presence text (stored value wins)                                                |
| `EMBED_FOOTER_TEXT`                    | No       | Embed footer. Default `✨ まぶさば`                                                     |
| `DISCORD_GUILD_ID / DISCORD_GUILD_IDS` | No       | For also clearing guild commands with `clear:commands` (comma separated)                |

Unknown variable names (with the above prefixes) are treated as typos and
cause a startup error. Configuration validation is centralized in
`src/config/env.ts`.

## Discord setup

1. Create an application and a bot in the
   [Discord Developer Portal](https://discord.com/developers/applications).
2. Intents:
   - `Guilds`, `GuildMessages` (always)
   - **Server Members Intent** (privileged): only requested when
     `ENABLE_GUILD_MEMBERS_INTENT=true`. Needed for welcome/auto-roles
   - **Message Content Intent** (privileged): only requested when
     `ENABLE_MESSAGE_CONTENT_INTENT=true`. Needed to detect repeated
     identical messages (message XP itself is granted without bodies)
   - `GuildModeration`: only requested when `MODERATION_ENABLED=true`

   If you use privileged intents, also enable them in the bot settings in
   the Discord Developer Portal.

3. Bot permissions: View Channel / Send Messages / Embed Links /
   Manage Roles (auto-roles and reward roles) / Moderate, Kick and Ban
   Members / Manage Messages (when using moderation). Only roles below the
   bot's highest role can be assigned automatically.

## Data

State is stored in a single SQLite file (`data/mabusaba.db`) and survives
restarts. Polls, recruitment posts, and timers are rescheduled at startup
(expired ones are processed immediately).

## Migrating from the previous version

The previous version's DB (`data/mabusaba.db`) opens as-is without
conversion (identical schema, verified by tests). All old environment
variable names work unchanged.

However, because of the safe defaults, **set these three new variables to
keep the previous behavior**:

```ini
ENABLE_GUILD_MEMBERS_INTENT=true
ENABLE_MESSAGE_CONTENT_INTENT=true
MODERATION_ENABLED=true
```

If they are unset, welcome/auto-roles do not fire, `/mod` replies that it is
disabled, and automatic timeouts do not run (a warning is logged at
startup). The `GuildVoiceStates` intent from the previous version was also
removed, as no feature uses it.

## Development

```bash
npm ci
npm run typecheck
npm run build
npm test          # build + all tests (including parity checks)
npm run check     # layer boundaries + public scan
npm run format:check
```

Layout: `src/config` (env validation) / `src/domain` (pure logic, no
discord.js dependency) / `src/platform` (SQLite, logger) / `src/discord`
(discord.js adapter) / `src/tools` (command sync/deletion) / `src/index.ts`
(composition root). See [DESIGN.md](DESIGN.md) for details and
[docs/parity.md](docs/parity.en.md) for the correspondence with the previous
version.

## Related documents

- Design: [DESIGN.md](DESIGN.md)
- Changelog: [CHANGELOG.md](CHANGELOG.md)
- Parity notes: [docs/parity.md](docs/parity.en.md)
- Contributing: [CONTRIBUTING.en.md](CONTRIBUTING.en.md)
- Security: [SECURITY.en.md](SECURITY.en.md)

## License

MIT — see [LICENSE](LICENSE). `"private": true` in `package.json` is there
to prevent accidental publishing to npm.
