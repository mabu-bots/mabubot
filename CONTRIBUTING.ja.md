# コントリビューション

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

## 開発

```bash
npm ci
npm run typecheck
npm test
npm run check
npm run format:check
```

## 規約

- レイヤー境界（`src/config` / `src/domain` / `src/platform` /
  `src/discord`）を守ること。`npm run check` が強制する。
- 挙動の変更にはテストが必要。コマンド定義と DB スキーマはパリティ
  フィクスチャで固定されているため、意図的に変える場合は同じ変更で
  `tests/fixtures/` と `docs/parity.md` を更新すること。
- コミット: 英語の Conventional Commits。
- `.env`、トークン、本番データをコミットしないこと。

## バージョン管理

- Semantic Versioningに従う。タグはGPG署名付きで、`vX.Y.Z`形式のみを使う。
- 変更は `CHANGELOG.md` の `## [Unreleased]` へ記録し、リリース時に
  その節を `## [X.Y.Z] - YYYY-MM-DD` へ改める。
- バージョン表記（パッケージ定義、README、表示箇所、テスト）は
  タグと同時に揃える。表記が古いままタグを打たない。
- Releaseはタグpushを起点に `.github/workflows/release.yml` が作成し、
  タグと版表記の一致とCHANGELOG該当節の存在を検証する。Release本文は
  該当節の転記とし、本番反映・実機確認の状態を明記する。

## 依存関係の更新

- `package-lock.json` をコミットし、単一の正とする。インストールは
  `npm ci` のみを使い、CI・配置では `npm install` を使わないことで、
  導入される依存が常にロックファイルと一致する形にする。
- Dependabot が npm と GitHub Actions を週次で確認する。minor/patch
  更新は1つの PR にグループ化され、major 更新は個別 PR になるため、
  破壊的変更を手作業で確認すること。
- CI は `npm ci` の後に `npm run audit`
  （`npm audit --audit-level=high`）でロックファイルの依存を監査し、
  high 以上の脆弱性があれば失敗する。
- 手作業で更新する場合は、ブランチを作成し、`npm update`
  （major 更新は `package.json` の編集）の後に `npm ci`、テスト、
  `npm run audit` を実行し、`CHANGELOG.md` の `## [Unreleased]` へ
  記録すること。
- 修正版のない脆弱性がある場合は、監査全体を黙らせないこと。
  脆弱性の ID・理由・確認日をイシューまたは PR へ記録し、次回の
  週次更新で再確認すること。
- 戻し手順: 更新コミットを revert して `package.json` と
  `package-lock.json` の両方を前の状態へ戻し、`npm ci` とテストを
  再実行すること。本番への再配置・再起動は明示的な承認が要る
  別手順とする。

## イシューとプルリクエスト

- イシューは小さい話題ごとに一つ作成してください。大きな作業は
  小さい話題へ分けてイシューを切り、親イシューには子イシューへの
  リンクと全体像だけを残してください。
- 作業の節目ごとに、進捗・判断と理由・検証結果・残件をメモとして
  イシューへコメントでまとめて追加してください。イシューを閉じる前に
  結果（コミット、テスト・CI、未確認事項）をコメントし、イシューだけ
  読めば経緯が追える形にしてください。
- イシューテンプレート（バグ報告 / 機能要望 / 作業）を使ってください。
  ラベルは種類 `bug` / `enhancement` / `task` / `documentation`、
  優先度 `priority: high` / `priority: low`、
  状態 `blocked` / `needs decision` です。
- Pull Request は小さく、1イシューの範囲に絞り、`Closes #<番号>` で
  イシューと連携してください。検証結果を書き、CI が緑のときだけ
  マージしてください。
- コミットメッセージは英語の
  [Conventional Commits](https://www.conventionalcommits.org/) 形式で、
  コミットには GPG 署名を付けてください。
- 秘密情報や個人情報をイシュー・Pull Request に書かないでください。
  伏せてから貼ってください。
