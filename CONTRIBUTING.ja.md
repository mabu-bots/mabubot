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
