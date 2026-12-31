# パリティチェックリスト（v1.0.0 -> v2.0.0）

[English](parity.en.md) | [日本語](parity.md)

フィクスチャの作り方: 前バージョンをスクラッチコピーでビルドし、`allCommands.map(c => c.toJSON())` を `tests/fixtures/commands.json` へ、新規ストアの `sqlite_master`（type/name/sql、空白を正規化）を `tests/fixtures/schema.json` へダンプしました。`tests/parity.test.ts` はテスト実行のたびに両方を深く比較します。

## 機械で確認済み

- [x] 全13件のスラッシュコマンド — 名前、説明、オプション、選択肢、必須フラグ、既定のメンバー権限（`welcome autorole rank leaderboard level game mod poll recruit timer watching ping help`）: JSONが同一。
- [x] SQLiteスキーマ（`sqlite_sequence` を含む14テーブル＋4インデックス）: 同一。既存の `data/mabusaba.db` は変換なしで開きます。旧来の単一自動ロールテーブルのマイグレーションは保持され、移植したストアテストでカバーしています。

## 移植したテスト（前バージョンのテストスイートで固定された挙動）

- [x] XP・レベルの計算、期間・時刻の解析、じゃんけん・スロット、数字ゲームのクールダウン（`tests/util.test.ts`）
- [x] ストアCRUD＋旧自動ロールマイグレーション（`tests/store.test.ts`）
- [x] プレゼンスサイクルの文・タイミング（`tests/presence-cycle.test.ts`）
- [x] READYウォッチドッグ（`tests/watchdog.test.ts`）

## 構造により保持（ハンドラー本体は移動し、書き直していない）

- [x] ようこそメッセージの描画（`{user}` `{server}` `{count}`）、自動ロールの一括→個別リトライ、ギルドあたり最大10件
- [x] メッセージXP 15–25 / 60秒クールダウン、レベルアップメッセージ＋報酬ロール
- [x] 数字ゲームを含むミニゲーム（1–100、10回試行、30分TTL、10分クールダウンで+30 XP）
- [x] モデレーション: warn/timeout/untimeout/kick/ban/unban/clear/mod-log、権限＋ロール階層チェック、スパムしきい値（5秒で6件、または10秒で同一5件 -> 10分タイムアウト＋一括削除＋modログ）
- [x] 投票（ボタン投票、変更可能、自動終了）、募集（定員、開始時刻での終了、24.8日超の分割スケジューリング）、タイマー（永続化、起動時の再スケジュール、所有者のみ取消）
- [x] `/watching` の保存テキスト互換性、プレゼンスサイクル形式
- [x] コマンド上書き同期・クリアツール（PUT置換＋検証）
- [x] 日本語のユーザー向け文字列、埋め込みの色・フッター既定値（`EMBED_FOOTER_TEXT` で上書き可）、help/ping文
- [x] 旧環境変数名（`DISCORD_TOKEN`、`DISCORD_APPLICATION_ID`、`DATA_DIR`、`WATCHING_TEXT`、`DISCORD_GUILD_ID(S)`）は動作し続けます

## 意図的な差分（安全な既定値・公開可能）

- 特権intentはオプトインです。`ENABLE_GUILD_MEMBERS_INTENT`、`ENABLE_MESSAGE_CONTENT_INTENT`（既定は無効）。これらがない場合、ようこそ・自動ロールは発火せず、同一内容スパム検出も発火できません。
- モデレーションはオプトインです。`MODERATION_ENABLED`（既定は無効）。`/mod` は機能が無効である旨を返信し、自動スパムタイムアウトは無効です。移行: 従来の挙動にするには3つすべてを `true` に設定してください。
- `GuildVoiceStates` intentを削除しました（ボイス状態を使う機能がなかったため）。
- ログは構造化JSON行です（`LOG_LEVEL`）。ログメッセージ文は、`[mabusaba]` プレフィックスの削除以外は不変です。
- 設定のタイプミス検出: 既知のプレフィックスを持つ未知の変数はフェイルファストします。
- グレースフルシャットダウンはDiscordクライアントも破棄します。ログイン失敗とトークン欠落は、分かりやすいメッセージとともに非ゼロで終了し、何も送信しません。
