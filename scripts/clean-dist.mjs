// 🧹 古いビルド成果物を消してからビルドする
// 💡 tsc は削除・改名されたソースの旧成果物を消さないため、残った古い
// テストやモジュールが実行され続ける抜け穴になる。dist だけを消す。
import { rmSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
if (basename(dist) !== "dist" || dirname(dist) !== root) {
  throw new Error(`削除対象が想定外です: ${dist}`);
}
rmSync(dist, { recursive: true, force: true });
