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
