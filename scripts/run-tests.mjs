// 🧪 ビルド済みテストを再帰的に集めて実行する
// 💡 シェルの glob 展開に頼ると、サブディレクトリ配下のテストを取りこぼしたり
// Windows の cmd.exe で展開されずに失敗したりする。ここでファイルシステムを
// 走査して集めることで、OS と配置によらず全件を実行し、0 件なら失敗させる。
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const testsRoot = join(root, "dist", "tests");

// 📌 dist/tests 配下の *.test.js を再帰的に集める
function collect(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return collect(path);
    return entry.name.endsWith(".test.js") ? [path] : [];
  });
}

const files = collect(testsRoot).sort();
if (files.length === 0) {
  console.error(
    "🧪 テストファイルが 0 件です。ビルド成果物を確認してください。",
  );
  process.exit(1);
}

console.log(`🧪 テストファイル ${files.length} 件を実行します`);
const result = spawnSync(process.execPath, ["--test", ...files], {
  cwd: root,
  stdio: "inherit",
});
if (result.error) {
  console.error(`🧪 テスト実行に失敗しました: ${result.error.message}`);
  process.exit(1);
}
process.exit(result.status ?? 1);
