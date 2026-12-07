import { db } from './db.js';

const LEGACY_DEMO_EMAILS = [
  'sara@sumi.app',
  'omar@sumi.app',
  'noura@sumi.app',
  'faisal@sumi.app',
  'leen@sumi.app',
  'tariq@sumi.app',
];

export function seedDatabase(): void {
  // Remove any previously seeded fake/demo accounts so only real users appear
  const placeholders = LEGACY_DEMO_EMAILS.map(() => '?').join(', ');
  db.prepare(`DELETE FROM users WHERE email IN (${placeholders})`).run(...LEGACY_DEMO_EMAILS);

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
