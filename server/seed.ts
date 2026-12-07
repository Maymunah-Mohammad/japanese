import crypto from 'node:crypto';
import { db, hashPassword, awardSeal } from './db.js';

const LEGACY_DEMO_EMAILS = [
  'sara@sumi.app',
  'omar@sumi.app',
  'noura@sumi.app',
  'faisal@sumi.app',
  'leen@sumi.app',
  'tariq@sumi.app',
];

const RESTORED_MAY_CHARS = [
  'あ', 'い', 'う', 'え', 'お',
  'か', 'き', 'く', 'け', 'こ',
  'さ', 'し', 'す', 'せ', 'そ',
  'た', 'ち', 'つ', 'て', 'と',
  'な', 'に',
];

export function seedDatabase(): void {
  // Remove any previously seeded fake/demo accounts so only real users appear
  const placeholders = LEGACY_DEMO_EMAILS.map(() => '?').join(', ');
  db.prepare(`DELETE FROM users WHERE email IN (${placeholders})`).run(...LEGACY_DEMO_EMAILS);

  // One-time idempotent restore of Maymunah's real account after switching Railway to Persistent Volume
  db.exec(`
    CREATE TABLE IF NOT EXISTS applied_migrations (
      key TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  const restoreKey = 'restore_maymunah_20261207';
  const alreadyRestored = db
    .prepare('SELECT key FROM applied_migrations WHERE key = ?')
    .get(restoreKey);
  if (!alreadyRestored) {
    const email = 'wr.maymunah@gmail.com';
    const existing = db
      .prepare('SELECT id, total_points FROM users WHERE email = ?')
      .get(email) as { id: number; total_points: number } | undefined;

    let userId: number;
    if (existing) {
      userId = Number(existing.id);
      if (Number(existing.total_points ?? 0) < 3996) {
        db.prepare(
          `UPDATE users
           SET name = 'Maymunah Aldeghaither',
               gender = 'female',
               hanko_text = '桜',
               hanko_color = '#C83E37',
               bio = 'في رحلة هادئة لتعلم الكتابة اليابانية',
               total_points = MAX(total_points, 3996),
               weekly_points = MAX(weekly_points, 3996),
               total_strokes = MAX(total_strokes, 358),
               accuracy_sum = CASE WHEN accuracy_count = 0 THEN 9500 ELSE accuracy_sum END,
               accuracy_count = CASE WHEN accuracy_count = 0 THEN 100 ELSE accuracy_count END
           WHERE id = ?`
        ).run(userId);
      }
    } else {
      const res = db
        .prepare(
          `INSERT INTO users (
            name, email, password_hash, hanko_text, hanko_color, gender, bio,
            total_points, weekly_points, total_strokes, accuracy_sum, accuracy_count, created_at
          ) VALUES (?, ?, ?, '桜', '#C83E37', 'female', ?, 3996, 3996, 358, 9500, 100, '2026-12-07 03:29:42')`
        )
        .run(
          'Maymunah Aldeghaither',
          email,
          hashPassword(crypto.randomBytes(24).toString('hex')),
          'في رحلة هادئة لتعلم الكتابة اليابانية'
        );
      userId = Number(res.lastInsertRowid);
    }

    const insertProg = db.prepare(`
      INSERT OR IGNORE INTO character_progress (
        user_id, char_id, script, mastery, attempts, best_accuracy, mastered
      ) VALUES (?, ?, 'hiragana', 95, 3, 95, 1)
    `);
    for (const ch of RESTORED_MAY_CHARS) {
      insertProg.run(userId, ch);
    }

    awardSeal(userId, 'welcome_ink', 'ختم البداية', '初', '#C83E37');
    awardSeal(userId, 'five_mastered', 'إتقان 5 حروف', '五', '#162447');
    awardSeal(userId, 'precise_brush', 'دقة الفرشاة', '精', '#C83E37');
    awardSeal(userId, 'memory_ink', 'كتابة من الذاكرة', '心', '#141414');

    db.prepare('INSERT INTO applied_migrations (key) VALUES (?)').run(restoreKey);
  }

  // Unify any legacy Eastern/Indic numerals in stored texts to standard Arabic 0-9
  db.exec(`
    UPDATE users SET bio = REPLACE(bio, '١٠', '10') WHERE bio LIKE '%١٠%';
    UPDATE collaborative_goals SET title = REPLACE(title, '١٬٠٠٠', '1,000') WHERE title LIKE '%١٬٠٠٠%';
    UPDATE collaborative_goals SET title = REPLACE(title, '٣٠٠', '300') WHERE title LIKE '%٣٠٠%';
    UPDATE collaborative_goals SET title = REPLACE(title, '٥٠٠', '500') WHERE title LIKE '%٥٠٠%';
    UPDATE user_seals SET title = REPLACE(title, '٥', '5') WHERE title LIKE '%٥%';
  `);

  const existingGoals = db
    .prepare('SELECT COUNT(*) as cnt FROM collaborative_goals')
    .get() as { cnt: number };
  if (existingGoals.cnt === 0) {
    const in5Days = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const in9Days = new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString();
    const in14Days = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const insertGoal = db.prepare(`
      INSERT INTO collaborative_goals (
        title, description, script_filter, target_count, current_count,
        badge_name, badge_kanji, ends_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertGoal.run(
      'تحدي الحبر الأسبوعي: 1,000 حرف هيراغانا معاً',
      'كل حرف هيراغانا تتمرن عليه في قسم الدروس أو الجلسات المباشرة يُضاف تلقائياً للهدف المشترك للمجتمع.',
      'hiragana',
      1000,
      0,
      'ختم الحبر الجماعي',
      '墨',
      in5Days
    );
    insertGoal.run(
      'تحدي البداية الهادئة: 300 تمرين بدقة عالية',
      'هدف تعاوني للمبتدئين للتركيز على ترتيب الخطوط الصحيح وجمال التوازن داخل المربع الياباني.',
      'all',
      300,
      0,
      'ختم التوازن',
      '和',
      in9Days
    );
    insertGoal.run(
      'موسم الكاتاكانا: 500 حرف بالفرشاة',
      'نكتشف معاً حروف الكاتاكانا المستخدمة للكلمات الحديثة بتمارين هادئة وتدريجية.',
      'katakana',
      500,
      0,
      'ختم الفرشاة',
      '筆',
      in14Days
    );
  }
}
