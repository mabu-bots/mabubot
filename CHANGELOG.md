# 変更履歴（CHANGELOG）

## v2.0.0（2026-12-12）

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
