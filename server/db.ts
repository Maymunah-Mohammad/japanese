import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = process.env.SUMI_DATA_DIR
  ? path.resolve(process.env.SUMI_DATA_DIR)
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'sumi.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    hanko_text TEXT NOT NULL DEFAULT '墨',
    hanko_color TEXT NOT NULL DEFAULT '#C83E37',
    gender TEXT NOT NULL DEFAULT 'female',
    bio TEXT NOT NULL DEFAULT 'في رحلة هادئة لتعلم الكتابة اليابانية',
    total_points INTEGER NOT NULL DEFAULT 0,
    weekly_points INTEGER NOT NULL DEFAULT 0,
    total_strokes INTEGER NOT NULL DEFAULT 0,
    accuracy_sum INTEGER NOT NULL DEFAULT 0,
    accuracy_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS character_progress (
    user_id INTEGER NOT NULL,
    char_id TEXT NOT NULL,
    script TEXT NOT NULL,
    mastery INTEGER NOT NULL DEFAULT 0,
    attempts INTEGER NOT NULL DEFAULT 0,
    best_accuracy INTEGER NOT NULL DEFAULT 0,
    mastered INTEGER NOT NULL DEFAULT 0,
    last_practiced_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, char_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS practice_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    char_id TEXT NOT NULL,
    script TEXT NOT NULL,
    mode TEXT NOT NULL,
    accuracy INTEGER NOT NULL,
    strokes_count INTEGER NOT NULL,
    points_earned INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS collaborative_goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    script_filter TEXT NOT NULL DEFAULT 'all',
    target_count INTEGER NOT NULL,
    current_count INTEGER NOT NULL DEFAULT 0,
    badge_name TEXT NOT NULL,
    badge_kanji TEXT NOT NULL,
    ends_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS goal_contributions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goal_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    amount INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (goal_id) REFERENCES collaborative_goals(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_seals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    seal_key TEXT NOT NULL,
    title TEXT NOT NULL,
    kanji TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#C83E37',
    earned_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, seal_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS live_rooms_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    title TEXT NOT NULL,
    host_name TEXT NOT NULL,
    participants_count INTEGER NOT NULL DEFAULT 0,
    winner_name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS email_reminder_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_key TEXT NOT NULL UNIQUE,
    sent_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    triggered_by TEXT NOT NULL DEFAULT 'scheduler',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Safe migration for existing databases created before gender / OAuth / email reminder support
try {
  db.exec(`ALTER TABLE users ADD COLUMN gender TEXT NOT NULL DEFAULT 'female'`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE users ADD COLUMN linkedin_id TEXT`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE users ADD COLUMN google_id TEXT`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE users ADD COLUMN weekly_reminder_opt_in INTEGER NOT NULL DEFAULT 1`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE users ADD COLUMN reminder_unsubscribe_token TEXT`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE users ADD COLUMN last_reminder_sent_at TEXT`);
} catch {
  // Column already exists
}

export function ensureUnsubscribeToken(userId: number): string {
  const existing = db
    .prepare('SELECT reminder_unsubscribe_token as token FROM users WHERE id = ?')
    .get(userId) as { token?: string | null } | undefined;
  if (existing?.token) return existing.token;
  const token = crypto.randomBytes(24).toString('hex');
  db.prepare('UPDATE users SET reminder_unsubscribe_token = ? WHERE id = ?').run(token, userId);
  return token;
}
// Sync any old cumulative mastery values to personal-best accuracy
db.exec(
  `UPDATE character_progress SET mastery = best_accuracy WHERE best_accuracy > 0 AND mastery != best_accuracy`
);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedKey = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedKey.length) return false;
  return crypto.timingSafeEqual(derived, storedKey);
}

export function createSessionToken(userId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    userId,
    expiresAt
  );
  return token;
}

export type UserGender = 'male' | 'female';

export function getRankInfo(
  points: number,
  gender: UserGender = 'female'
): { title: string; jp: string; nextPoints: number | null } {
  const isM = gender === 'male';
  if (points >= 3500) return { title: isM ? 'أستاذ السُومي' : 'أستاذة السُومي', jp: '師範', nextPoints: null };
  if (points >= 1800) return { title: isM ? 'خطاط الدوجو' : 'خطاطة الدوجو', jp: '達人', nextPoints: 3500 };
  if (points >= 800) return { title: isM ? 'كاتب متقن' : 'كاتبة متقنة', jp: '中級', nextPoints: 1800 };
  if (points >= 250) return { title: isM ? 'متدرب الخط' : 'متدربة الخط', jp: '門下', nextPoints: 800 };
  return { title: isM ? 'مبتدئ الحبر' : 'مبتدئة الحبر', jp: '初歩', nextPoints: 250 };
}

export function awardSeal(
  userId: number,
  sealKey: string,
  title: string,
  kanji: string,
  color = '#C83E37'
): boolean {
  const res = db
    .prepare(
      `INSERT OR IGNORE INTO user_seals (user_id, seal_key, title, kanji, color)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(userId, sealKey, title, kanji, color);
  return Number(res.changes) > 0;
}

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  gender: UserGender;
  hankoText: string;
  hankoColor: string;
  bio: string;
  totalPoints: number;
  weeklyPoints: number;
  totalStrokes: number;
  avgAccuracy: number;
  rankTitle: string;
  rankJp: string;
  nextRankPoints: number | null;
  masteredCount: number;
  weeklyReminderOptIn: boolean;
  createdAt: string;
}

export function formatSafeUser(row: Record<string, unknown>): SafeUser {
  const totalPoints = Number(row.total_points ?? 0);
  const accuracySum = Number(row.accuracy_sum ?? 0);
  const accuracyCount = Number(row.accuracy_count ?? 0);
  const gender: UserGender = row.gender === 'male' ? 'male' : 'female';
  const rank = getRankInfo(totalPoints, gender);
  const masteredRow = db
    .prepare('SELECT COUNT(*) as cnt FROM character_progress WHERE user_id = ? AND mastered = 1')
    .get(Number(row.id)) as { cnt: number } | undefined;

  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    gender,
    hankoText: String(row.hanko_text ?? '墨'),
    hankoColor: String(row.hanko_color ?? '#C83E37'),
    bio: String(row.bio ?? ''),
    totalPoints,
    weeklyPoints: Number(row.weekly_points ?? 0),
    totalStrokes: Number(row.total_strokes ?? 0),
    avgAccuracy: accuracyCount > 0 ? Math.round(accuracySum / accuracyCount) : 0,
    rankTitle: rank.title,
    rankJp: rank.jp,
    nextRankPoints: rank.nextPoints,
    masteredCount: Number(masteredRow?.cnt ?? 0),
    weeklyReminderOptIn: Number(row.weekly_reminder_opt_in ?? 1) !== 0,
    createdAt: String(row.created_at ?? ''),
  };
}
