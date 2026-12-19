// ------------------------------------------------------------
// Machine-checked parity against fixtures extracted from the previous
// version (tests/fixtures/, see docs/parity.md for how they were made).
// ------------------------------------------------------------
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { allCommands } from "../src/discord/commands.js";
import { MabusabaStore } from "../src/platform/store.js";

function fixture(name: string): unknown {
  const path = fileURLToPath(
    new URL(`../../tests/fixtures/${name}`, import.meta.url),
  );
  return JSON.parse(readFileSync(path, "utf8"));
}

describe("parity with the previous version", () => {
  it("slash command definitions are identical (13 commands)", () => {
    assert.deepEqual(
      JSON.parse(
        JSON.stringify(allCommands.map((command) => command.toJSON())),
      ),
      fixture("commands.json"),
    );
  });

  it("SQLite schema is identical, so existing data opens unconverted", () => {
    const dir = mkdtempSync(join(tmpdir(), "mabubot-parity-"));
    try {
      const store = new MabusabaStore(dir);
      store.close();
      const db = new DatabaseSync(join(dir, "mabusaba.db"), {
        readOnly: true,
      });
      const rows = db
        .prepare(
          "SELECT type, name, sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY type, name",
        )
        .all() as Array<{ type: string; name: string; sql: string }>;
      db.close();
      assert.deepEqual(
        rows.map((row) => ({
          type: row.type,
          name: row.name,
          sql: row.sql.replace(/\s+/g, " ").trim(),
        })),
        fixture("schema.json"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
