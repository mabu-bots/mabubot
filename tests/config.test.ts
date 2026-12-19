import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ConfigError, parseConfig, requireConfig } from "../src/config/env.js";

describe("parseConfig", () => {
  it("defaults privileged intents and moderation to opt-in (off)", () => {
    const config = parseConfig({});
    assert.equal(config.enableGuildMembersIntent, false);
    assert.equal(config.enableMessageContentIntent, false);
    assert.equal(config.moderationEnabled, false);
    assert.equal(config.dataDir, "./data");
    assert.equal(config.logLevel, "info");
  });

  it("parses explicit opt-ins", () => {
    const config = parseConfig({
      ENABLE_GUILD_MEMBERS_INTENT: "true",
      ENABLE_MESSAGE_CONTENT_INTENT: "1",
      MODERATION_ENABLED: "yes",
    });
    assert.equal(config.enableGuildMembersIntent, true);
    assert.equal(config.enableMessageContentIntent, true);
    assert.equal(config.moderationEnabled, true);
  });

  it("rejects non-boolean opt-in values", () => {
    assert.throws(
      () => parseConfig({ MODERATION_ENABLED: "maybe" }),
      ConfigError,
    );
  });

  it("detects typo'd variable names", () => {
    assert.throws(
      () => parseConfig({ MODERATION_ENABLE: "true" }),
      /Unknown environment variable/,
    );
    assert.throws(
      () => parseConfig({ DISCORD_TOKN: "x" }),
      /Unknown environment variable/,
    );
  });

  it("ignores unrelated environment variables", () => {
    assert.doesNotThrow(() => parseConfig({ PATH: "/usr/bin", HOME: "/x" }));
  });

  it("keeps the old DISCORD_GUILD_ID fallback and prefers the plural form", () => {
    assert.deepEqual(
      parseConfig({ DISCORD_GUILD_ID: "1".repeat(18) }).discordGuildIds,
      ["1".repeat(18)],
    );
    assert.deepEqual(
      parseConfig({
        DISCORD_GUILD_ID: "1".repeat(18),
        DISCORD_GUILD_IDS: `${"2".repeat(18)}, ${"3".repeat(18)}`,
      }).discordGuildIds,
      ["2".repeat(18), "3".repeat(18)],
    );
  });

  it("validates snowflake IDs and LOG_LEVEL", () => {
    assert.throws(
      () => parseConfig({ DISCORD_APPLICATION_ID: "not-an-id" }),
      ConfigError,
    );
    assert.throws(() => parseConfig({ LOG_LEVEL: "verbose" }), ConfigError);
    assert.equal(parseConfig({ LOG_LEVEL: "DEBUG" }).logLevel, "debug");
  });

  it("requireConfig reports missing required values", () => {
    assert.throws(
      () => requireConfig(parseConfig({}), ["discordToken"]),
      /DISCORD_TOKEN is required/,
    );
    assert.doesNotThrow(() =>
      requireConfig(parseConfig({ DISCORD_TOKEN: "x" }), ["discordToken"]),
    );
  });
});
