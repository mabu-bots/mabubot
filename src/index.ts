// ------------------------------------------------------------
// Composition root: config -> store -> client -> handlers. No feature
// logic lives here. Command registration is NOT done at startup; only
// `npm run sync:commands` registers commands (overwrite sync), so a
// restart never resurrects commands that were deliberately removed.
// ------------------------------------------------------------
import { Client, GatewayIntentBits, Partials } from "discord.js";
import { ConfigError, getConfig, requireConfig } from "./config/env.js";
import { MabusabaStore } from "./platform/store.js";
import { logger } from "./platform/logger.js";
import { handleChatInputCommand } from "./discord/commands.js";
import { registerEvents } from "./discord/events.js";
import { applyWatching } from "./discord/watching.js";
import { reschedulePolls } from "./discord/poll.js";
import { rescheduleRecruits } from "./discord/recruit.js";
import { rescheduleTimers } from "./discord/timer.js";
import { EMBED_COLOR_ERROR, buildEmbed } from "./discord/embeds.js";
import { attachReadyWatchdog } from "./discord/watchdog.js";

function main(): void {
  let config;
  try {
    config = getConfig();
    requireConfig(config, ["discordToken"]);
  } catch (error) {
    if (error instanceof ConfigError) {
      logger.error(`Configuration error: ${error.message}`);
      process.exit(1);
    }
    throw error;
  }

  const store = new MabusabaStore(config.dataDir);

  // ------------------------------------------------------------
  // Privileged intents are opt-in (see config/env.ts). GuildVoiceStates
  // from the previous version was dropped: no feature uses voice state.
  // ------------------------------------------------------------
  const intents = [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages];
  if (config.enableGuildMembersIntent) {
    intents.push(GatewayIntentBits.GuildMembers);
  } else {
    logger.warn(
      "ENABLE_GUILD_MEMBERS_INTENT is not set: welcome messages and auto-roles will not fire.",
    );
  }
  if (config.enableMessageContentIntent) {
    intents.push(GatewayIntentBits.MessageContent);
  } else {
    logger.warn(
      "ENABLE_MESSAGE_CONTENT_INTENT is not set: message content is empty, so same-content spam detection cannot fire.",
    );
  }
  if (config.moderationEnabled) {
    intents.push(GatewayIntentBits.GuildModeration);
  } else {
    logger.warn(
      "MODERATION_ENABLED is not set: /mod and automatic spam timeout are disabled.",
    );
  }

  const client = new Client({
    intents,
    partials: [
      Partials.Message,
      Partials.Channel,
      Partials.GuildMember,
      Partials.User,
    ],
  });

  const stopWatchdog = attachReadyWatchdog(client);

  client.once("clientReady", () => {
    logger.info(`Logged in as ${client.user?.tag}`);
    applyWatching(client, store);
    for (const [name, reschedule] of [
      ["polls", reschedulePolls],
      ["recruits", rescheduleRecruits],
      ["timers", rescheduleTimers],
    ] as const) {
      try {
        reschedule(client, store);
      } catch (error) {
        logger.error(`reschedule ${name} failed`, error);
      }
    }
  });

  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    try {
      await handleChatInputCommand(interaction, client, store);
    } catch (error) {
      logger.error("interaction failed", error);
      const embed = buildEmbed(
        "⚠️ 処理に失敗しました",
        "処理に失敗しました。",
        EMBED_COLOR_ERROR,
      );
      if (interaction.replied || interaction.deferred) {
        await interaction
          .followUp({ embeds: [embed], ephemeral: true })
          .catch(() => undefined);
      } else {
        await interaction
          .reply({ embeds: [embed], ephemeral: true })
          .catch(() => undefined);
      }
    }
  });

  registerEvents(client, store);

  client.on("error", (error) => logger.error("client error", error));
  client.on("shardError", (error, shardId) =>
    logger.error(`shard ${shardId} error`, error),
  );
  process.on("unhandledRejection", (reason) =>
    logger.error("unhandled rejection", reason),
  );
  process.on("uncaughtException", (error) =>
    logger.error("uncaught exception", error),
  );

  let shuttingDown = false;
  const shutdown = (signal: string): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`Received ${signal}; shutting down.`);
    stopWatchdog();
    void client
      .destroy()
      .catch(() => undefined)
      .finally(() => {
        try {
          store.close();
        } finally {
          process.exit(0);
        }
      });
    // ---------------------------------------------------------
    // Never hang a supervisor restart on a stuck gateway close.
    // ---------------------------------------------------------
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  client.login(config.discordToken).catch((error: unknown) => {
    logger.error("login failed", error);
    store.close();
    process.exit(1);
  });
}

main();
