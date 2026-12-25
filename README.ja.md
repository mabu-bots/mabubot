# mabubot（まぶさばボット）

[English](README.md) | [日本語](README.ja.md)

Discord bot: welcome messages, auto-roles, levels/XP, mini-games, moderation, polls, recruitment and timers.

TypeScript + discord.js v14 / Node.js 22.13.0 以上 27 未満（`node:sqlite` がフラグなしで使える下限。開発時の固定版は `.node-version`）/ SQLite（`node:sqlite`、ネイティブ依存なし）の単体 Discord Bot です。他の Bot とは接続しません。

## できること

- 歓迎メッセージ・自動役職（参加時、ギルドごとに最大10件）
- レベル・経験値（メッセージXP 15〜25、60秒クールダウン、報酬ロール）
- ミニゲーム（じゃんけん・コイントス・スロット・数当て、勝利でXP）
- モデレーション（警告・タイムアウト・キック・BAN・一括削除・ログ、連投の自動タイムアウト）※要 opt-in
- ボタン投票・募集（自動締切つき）・タイマー（再起動後も再スケジュール）
- プレゼンス・サイクル（1分ごとに経過時間と現在時刻を交互表示）

コマンド: `/welcome` `/autorole` `/rank` `/leaderboard` `/level` `/game` `/mod` `/poll` `/recruit` `/timer` `/watching` `/ping` `/help`（13件）。各コマンドの詳細は `/help` と [docs/parity.md](docs/parity.md) を参照してください。返信は原則として実行者にだけ見える埋め込みです。

## クイックスタート

```bash
npm ci
npm run build
cp .env.example .env   # DISCORD_TOKEN / DISCORD_APPLICATION_ID 等を設定
set -a; source .env; set +a
npm run sync:commands  # スラッシュコマンドを上書き同期（初回・変更時）
npm start
```

`.env` は自動では読み込まれません（dotenv 非依存）。上記のように export するか、`deploy/` のテンプレート（pm2 / systemd）を使ってください。トークンが無い状態で `npm start` すると、設定エラーを表示して何も送信せず終了します。

コマンド同期は `sync:commands` だけが行い、Bot 起動時には行いません（全置換 PUT＋検証）。古いコマンドの全削除は `npm run clear:commands` です。

## 環境変数

| 変数                                   | 必須 | 説明                                                          |
| -------------------------------------- | ---- | ------------------------------------------------------------- |
| `DISCORD_TOKEN`                        | ○    | Discord Bot のトークン                                        |
| `DISCORD_APPLICATION_ID`               | △    | アプリケーション ID。コマンド同期・削除に必須、起動時は不要   |
| `DATA_DIR`                             | ―    | SQLite の保存先。既定 `./data`（`data/mabusaba.db`）          |
| `LOG_LEVEL`                            | ―    | `debug`/`info`/`warn`/`error`。既定 `info`                    |
| `ENABLE_GUILD_MEMBERS_INTENT`          | ―    | 特権インテント opt-in。歓迎・自動役職に必要。既定 `false`     |
| `ENABLE_MESSAGE_CONTENT_INTENT`        | ―    | 特権インテント opt-in。同一内容連投の検知に必要。既定 `false` |
| `MODERATION_ENABLED`                   | ―    | `/mod` と自動タイムアウトの opt-in。既定 `false`              |
| `WATCHING_TEXT`                        | ―    | プレゼンスのカスタム文言（保存値が優先）                      |
| `EMBED_FOOTER_TEXT`                    | ―    | 埋め込みフッター。既定 `✨ まぶさば`                          |
| `DISCORD_GUILD_ID / DISCORD_GUILD_IDS` | ―    | `clear:commands` でギルドコマンドも消す場合（カンマ区切り）   |

未知の変数名（上記プレフィックス付き）はタイプミスとして起動時にエラーになります。設定の検証は `src/config/env.ts` に集約されています。

## 必要な Discord 設定

1. [Discord Developer Portal](https://discord.com/developers/applications) でアプリケーションと Bot を作成します。
2. インテント:

- `Guilds`、`GuildMessages`（常時）
- **Server Members Intent**（特権）: `ENABLE_GUILD_MEMBERS_INTENT=true` のときだけ要求。歓迎・自動役職に必要
- **Message Content Intent**（特権）: `ENABLE_MESSAGE_CONTENT_INTENT=true` のときだけ要求。同一内容の連投検知に必要（メッセージXP自体は本文なしでも付与されます）
- `GuildModeration`: `MODERATION_ENABLED=true` のときだけ要求

特権インテントを使う場合は Discord Developer Portal の Bot 設定でも有効化してください。
3. Bot の権限: チャンネルを見る／メッセージを送信する／埋め込みリンク／ロールの管理（自動役職・報酬ロール）／メンバーをモデレート・キック・BAN／メッセージの管理（モデレーションを使う場合）。自動付与できるのは Bot の最上位ロールより下のロールだけです。

## データ

状態は SQLite ファイル1つ（`data/mabusaba.db`）に保存され、再起動しても残ります。投票・募集・タイマーは起動時に再スケジュールされます（期限切れは即時処理）。

## 旧バージョンからの移行

旧バージョンの DB（`data/mabusaba.db`）は変換なしでそのまま開けます（スキーマ同一をテストで検証）。旧 env 名はすべてそのまま使えます。

ただし安全な既定値のため、**従来どおり動かすには次の3つを新たに設定してください**:

```ini
ENABLE_GUILD_MEMBERS_INTENT=true
ENABLE_MESSAGE_CONTENT_INTENT=true
MODERATION_ENABLED=true
```

未設定の場合、歓迎・自動役職は発火せず、`/mod` は「無効です」と返し、自動タイムアウトも動きません（起動時に警告ログが出ます）。また旧版にあった `GuildVoiceStates` インテントは、使う機能がないため削除しました。

## 開発

```bash
npm ci
npm run typecheck
npm run build
npm test          # ビルド＋全テスト（パリティ検証含む）
npm run check     # 層境界＋公開スキャン
npm run format:check
```

構成は `src/config`（env 検証）/ `src/domain`（純粋ロジック、discord.js 非依存）/ `src/platform`（SQLite・ロガー）/ `src/discord`（discord.js アダプタ）/ `src/tools`（コマンド同期・削除）/ `src/index.ts`（合成ルート）です。詳細は [DESIGN.md](DESIGN.md)、旧版との対応は [docs/parity.md](docs/parity.md) を参照してください。

## 関連ドキュメント

- 設計: [DESIGN.md](DESIGN.md)
- 変更履歴: [CHANGELOG.md](CHANGELOG.md)
- パリティ確認: [docs/parity.md](docs/parity.md)
- 貢献: [CONTRIBUTING.ja.md](CONTRIBUTING.ja.md)
- セキュリティ: [SECURITY.ja.md](SECURITY.ja.md)

## ライセンス

MIT — [LICENSE](LICENSE) を参照。`package.json` の `private: true` は npm への誤公開防止のための設定です。
