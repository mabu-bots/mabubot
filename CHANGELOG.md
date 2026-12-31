# 変更履歴（CHANGELOG）

## [Unreleased]

- ドキュメントを日本語正本へ統一した: `CONTRIBUTING.md`・`SECURITY.md`・`CODE_OF_CONDUCT.md`・`docs/parity.md` は日本語版を正本ファイル名、英語版を `.en.md` とし、言語切替・参照リンクを更新した（旧 `.ja.md` は廃止）。英語のみだった `CODE_OF_CONDUCT.md`・`docs/parity.md` は日本語訳を新規作成した

- READMEを日本語正本へ統一した: 日本語版を `README.md`、英語版を `README.en.md` とし、言語切替リンクを更新した（旧 `README.ja.md` は廃止）

- 依存関係の安定化機構を追加: CIで `npm run audit`（`npm audit --audit-level=high`）によりロックファイルの依存を監査し、Dependabotは週次でminor/patchをグループ化・majorは個別PRとし、更新・戻し手順をCONTRIBUTINGへ明記した

- イシューフォーム・PRテンプレートの表記を英日併記の統一形へそろえた。あわせて空イシューを無効化した（リポジトリ固有項目は保持）

- イシュー・プルリクエスト運用を全リポジトリ共通の形へ統一した（小さい話題ごとにイシューを一つ作成し、節目ごとにメモコメントを残す。イシューテンプレート3種、PRテンプレート、ラベル体系、CONTRIBUTINGの明記）。

- バージョン管理を全リポジトリ共通の形へ統一した（SemVer、GPG署名タグ `vX.Y.Z`、CHANGELOGの `[Unreleased]` 運用、タグ起点のReleaseワークフローでのタグ・版表記一致検証）。

### 修正

- ドキュメントを英日二本立てにした: `README.md`（英語）/ `README.ja.md`（日本語）、`CONTRIBUTING.ja.md`、`SECURITY.ja.md` を追加し、各冒頭に言語切替リンクを付けた。あわせて README の `private: true` の説明を実態へ是正した

- CI: Node 22 / 24 / 26（Ubuntu）と Node 24（Windows）のマトリクスで検証するよう変更。
- `engines.node` を実態に合わせて `>=22 <27` から `>=22.13.0 <27` へ是正（`node:sqlite` がフラグなしで使えるのは Node 22.13.0 からのため）。README / DESIGN の Node 版表記も追随。
- テスト実行をシェルの glob から再帰走査スクリプトへ変更し、サブディレクトリ配下のテストも全件実行・0 件なら失敗する形にした（Windows でも動く）。ビルド前に `dist/` を消し、削除・改名された旧成果物が残って実行される抜け穴を塞いだ。
- 公開スキャンの検出値をログへ再掲しないよう変更。

## v2.0.0（2026-12-12）

- 本番反映: 済み（本番で稼働中。このRelease作成自体は本番変更ではない）
- 実機確認: 本番稼働で確認済み（このタグ付けに伴う新規の実機確認は未実施）

- 本番反映: 済み（本番で稼働中。このRelease作成自体は本番変更ではない）
- 実機確認: 本番稼働で確認済み（このタグ付けに伴う新規の実機確認は未実施）

### 変更

- 層分離（config / domain / platform / discord / tools）と設定検証（タイプミス検出・fail-fast）を導入
- 安全な既定値: 特権インテントとモデレーション（`/mod`・自動タイムアウト）は env による明示 opt-in（移行時は README の移行節を参照）
- 個人インフラ情報の排除、構造化ログ（`LOG_LEVEL`）、graceful shutdown の整備
- コマンド定義・DB スキーマのパリティをフィクスチャで機械検証するテストを追加
- コマンド・日本語文言・閾値・保存形式は旧版と同一（既存 DB を変換なしで開ける）

## v1.0.0（2026-11-28）

### 追加

- 統一開発フローの土台（Issue / PR テンプレート、CONTRIBUTING、CI ワークフロー、Dependabot）を追加
- ワンコマンドビルド（build.sh / build.bat）を追加
- 自動ロール（複数対応）とプレゼンス・サイクルの単体テストを追加

### 変更

- ゼロから再実装し、バージョンを 1.0.0 に振り直した。旧実装（v0.1.0 系、本番は GitHub 未 push の自動ロール複数対応を含む）の全機能・全コマンドを再現し、保存形式（SQLite `data/mabusaba.db`）は旧実装と同一に保った
- テストの配置を `src/test/` からルートの `tests/` に移し、ビルド成果物を `dist/src/` と `dist/tests/` に分けた
- パッケージ名を `mabusaba-bot` から `mabubot` に変えた（DB ファイル名は据え置き）
- CI を ci.yml のみに集約した（旧リポジトリの Format 自動修正・CodeQL・Stale・Lock Threads・Release Drafter のワークフローは不採用。Dependabot は継続）
- コメント規約（バナー見出し＋絵文字マーカー）とドキュメント形式（README のメタ表・コマンド表・環境変数表・判断記録）を基準に統一した
