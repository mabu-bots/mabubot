// ------------------------------------------------------------
// SQLite row shapes shared by the platform store and domain logic.
// Table/column names are unchanged from the previous version, so an
// existing production database opens unconverted.
// ------------------------------------------------------------

export interface WelcomeRow {
  guild_id: string;
  channel_id: string;
  message: string | null;
}

// ------------------------
// 📊 ユーザーの XP・レベル
// ------------------------
export interface XpRow {
  guild_id: string;
  user_id: string;
  xp: number;
  level: number;
  last_xp_at_ms: number;
}

// -------------------
// 🎁 レベル報酬ロール
// -------------------
export interface LevelRewardRow {
  guild_id: string;
  level: number;
  role_id: string;
}

// ------------------
// ⚠️ 警告レコード
// ------------------
export interface WarnRow {
  id: number;
  guild_id: string;
  user_id: string;
  moderator_id: string;
  reason: string;
  created_at_ms: number;
}

// ------------------------------------------------------------
// 🗳️ 投票（options は DB 上 JSON 文字列、読み出し時に配列へ戻す）
// ------------------------------------------------------------
export interface PollRow {
  id: string;
  guild_id: string;
  channel_id: string;
  message_id: string;
  question: string;
  options: string[];
  ends_at_ms: number;
  created_by: string;
  closed: number;
}

// ------------------
// 📣 募集
// ------------------
export interface RecruitRow {
  id: string;
  guild_id: string;
  channel_id: string;
  message_id: string;
  title: string;
  max_members: number;
  starts_at_ms: number;
  description: string | null;
  created_by: string;
  closed: number;
}

// ------------------
// ⏰ タイマー
// ------------------
export interface TimerRow {
  id: string;
  guild_id: string;
  channel_id: string;
  user_id: string;
  message: string;
  fires_at_ms: number;
  created_at_ms: number;
}
