// ------------------------------------------------------------
// Environment parsing and validation. This is the only module that reads
// process.env for application settings (the logger reads LOG_LEVEL itself
// so importing it never triggers validation).
//
// Safe defaults: privileged intents and moderation are explicit opt-in.
// A deployment migrating from the previous version must set
// ENABLE_GUILD_MEMBERS_INTENT, ENABLE_MESSAGE_CONTENT_INTENT and
// MODERATION_ENABLED to true to keep the previous behaviour (see README).
// ------------------------------------------------------------

export interface AppConfig {
  discordToken: string;
  discordApplicationId: string;
  // ------------------------------------------------------------
  // Guilds whose guild-scoped commands clear:commands also deletes.
  // ------------------------------------------------------------
  discordGuildIds: string[];
  dataDir: string;
  logLevel: "debug" | "info" | "warn" | "error";
  watchingText: string;
  embedFooterText: string;
  enableGuildMembersIntent: boolean;
  enableMessageContentIntent: boolean;
  moderationEnabled: boolean;
}

export class ConfigError extends Error {}

const KNOWN_KEYS = new Set([
  "DISCORD_TOKEN",
  "DISCORD_APPLICATION_ID",
  "DISCORD_GUILD_ID",
  "DISCORD_GUILD_IDS",
  "DATA_DIR",
  "LOG_LEVEL",
  "WATCHING_TEXT",
  "EMBED_FOOTER_TEXT",
  "ENABLE_GUILD_MEMBERS_INTENT",
  "ENABLE_MESSAGE_CONTENT_INTENT",
  "MODERATION_ENABLED",
]);

// ------------------------------------------------------------
// Keys with these prefixes that are not known are almost certainly typos
// (e.g. MODERATION_ENABLE). Unrelated process environment is ignored.
// ------------------------------------------------------------
const WATCHED_PREFIXES = [
  "DISCORD_",
  "DATA_",
  "LOG_",
  "WATCHING_",
  "EMBED_",
  "ENABLE_",
  "MODERATION_",
];

const SNOWFLAKE = /^\d{17,20}$/;

function parseBool(
  env: NodeJS.ProcessEnv,
  key: string,
  fallback: boolean,
): boolean {
  const raw = env[key]?.trim().toLowerCase();
  if (raw === undefined || raw === "") return fallback;
  if (["true", "1", "yes", "on"].includes(raw)) return true;
  if (["false", "0", "no", "off"].includes(raw)) return false;
  throw new ConfigError(
    `${key} must be a boolean (true/false), got ${JSON.stringify(env[key])}.`,
  );
}

function parseSnowflake(env: NodeJS.ProcessEnv, key: string): string {
  const raw = env[key]?.trim() ?? "";
  if (raw && !SNOWFLAKE.test(raw)) {
    throw new ConfigError(`${key} must be a Discord snowflake ID.`);
  }
  return raw;
}

export function parseConfig(env: NodeJS.ProcessEnv): AppConfig {
  const unknown = Object.keys(env).filter(
    (key) =>
      !KNOWN_KEYS.has(key) &&
      WATCHED_PREFIXES.some((prefix) => key.startsWith(prefix)),
  );
  if (unknown.length) {
    throw new ConfigError(
      `Unknown environment variable(s): ${unknown.sort().join(", ")}. ` +
        `Check for typos; see .env.example for the supported variables.`,
    );
  }

  const logLevelRaw = env.LOG_LEVEL?.trim().toLowerCase() || "info";
  if (!["debug", "info", "warn", "error"].includes(logLevelRaw)) {
    throw new ConfigError(
      `LOG_LEVEL must be debug, info, warn or error, got ${JSON.stringify(env.LOG_LEVEL)}.`,
    );
  }

  // -----------------------------------------------------------
  // DISCORD_GUILD_IDS (comma separated) with the older singular
  // DISCORD_GUILD_ID as fallback, as before.
  // -----------------------------------------------------------
  const guildIds = [
    ...new Set(
      (env.DISCORD_GUILD_IDS ?? env.DISCORD_GUILD_ID ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ];
  for (const id of guildIds) {
    if (!SNOWFLAKE.test(id)) {
      throw new ConfigError(
        "DISCORD_GUILD_ID / DISCORD_GUILD_IDS must contain Discord snowflake IDs.",
      );
    }
  }

  return {
    discordToken: env.DISCORD_TOKEN?.trim() ?? "",
    discordApplicationId: parseSnowflake(env, "DISCORD_APPLICATION_ID"),
    discordGuildIds: guildIds,
    dataDir: env.DATA_DIR?.trim() || "./data",
    logLevel: logLevelRaw as AppConfig["logLevel"],
    watchingText: env.WATCHING_TEXT?.trim() ?? "",
    embedFooterText: env.EMBED_FOOTER_TEXT?.trim() || "✨ まぶさば",
    enableGuildMembersIntent: parseBool(
      env,
      "ENABLE_GUILD_MEMBERS_INTENT",
      false,
    ),
    enableMessageContentIntent: parseBool(
      env,
      "ENABLE_MESSAGE_CONTENT_INTENT",
      false,
    ),
    moderationEnabled: parseBool(env, "MODERATION_ENABLED", false),
  };
}

let cached: AppConfig | null = null;

// --------------------------------------------------
// Process-wide config, parsed once from process.env.
// --------------------------------------------------
export function getConfig(): AppConfig {
  cached ??= parseConfig(process.env);
  return cached;
}

// ------------------------------------------------------------
// Fail fast with an actionable message when a required value is missing.
// ------------------------------------------------------------
export function requireConfig(
  config: AppConfig,
  keys: Array<"discordToken" | "discordApplicationId">,
): void {
  const names = {
    discordToken: "DISCORD_TOKEN",
    discordApplicationId: "DISCORD_APPLICATION_ID",
  } as const;
  const missing = keys.filter((key) => !config[key]).map((key) => names[key]);
  if (missing.length) {
    throw new ConfigError(
      `${missing.join(" and ")} ${missing.length > 1 ? "are" : "is"} required. ` +
        `Copy .env.example to .env, set the value(s), and export them ` +
        `(or use the deploy/ templates, which load .env).`,
    );
  }
}
