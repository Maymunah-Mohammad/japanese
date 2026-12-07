import { db, hashPassword, awardSeal } from './db.js';

const DEMO_USERS = [
  {
    name: 'سارة العتيبي',
    email: 'sara@sumi.app',
    hankoText: '桜',
    hankoColor: '#C83E37',
    bio: 'أحب التمرين اليومي على الهيراغانا بالفرشاة اليابانية',
    totalPoints: 2140,
    weeklyPoints: 580,
    totalStrokes: 842,
    accuracySum: 9100,
    accuracyCount: 100,
    masteredChars: ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ', 'た', 'ち', 'つ', 'て', 'と', 'な', 'に', 'ぬ', 'ね', 'の'],
  },
  {
    name: 'عمر الغامدي',
    email: 'omar@sumi.app',
    hankoText: '海',
    hankoColor: '#162447',
    bio: 'أتعلم اليابانية استعداداً لرحلتي إلى كيوتو',
    totalPoints: 1620,
    weeklyPoints: 495,
    totalStrokes: 650,
    accuracySum: 8800,
    accuracyCount: 100,
    masteredChars: ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ', 'た', 'ち', 'つ'],
  },
  {
    name: 'نورة الحربي',
    email: 'noura@sumi.app',
    hankoText: '月',
    hankoColor: '#C83E37',
    bio: 'أكتب 10 دقائق كل مساء بقلم الآيباد',
    totalPoints: 1290,
    weeklyPoints: 420,
    totalStrokes: 512,
    accuracySum: 9300,
    accuracyCount: 100,
    masteredChars: ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ'],
  },
  {
    name: 'فيصل الشهري',
    email: 'faisal@sumi.app',
    hankoText: '風',
    hankoColor: '#141414',
    bio: 'مهتم بالخط الياباني وترتيب الخطوط الصحيح',
    totalPoints: 890,
    weeklyPoints: 310,
    totalStrokes: 380,
    accuracySum: 8600,
    accuracyCount: 100,
    masteredChars: ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ'],
  },
  {
    name: 'لين الدوسري',
    email: 'leen@sumi.app',
    hankoText: '花',
    hankoColor: '#C83E37',
    bio: 'بداية رحلتي في الهيراغانا والكاتاكانا',
    totalPoints: 540,
    weeklyPoints: 260,
    totalStrokes: 230,
    accuracySum: 8900,
    accuracyCount: 100,
    masteredChars: ['あ', 'い', 'う', 'え', 'お', 'か', 'き'],
  },
  {
    name: 'طارق المالكي',
    email: 'tariq@sumi.app',
    hankoText: '山',
    hankoColor: '#162447',
    bio: 'مبتدئ شغوف باللغة والثقافة اليابانية',
    totalPoints: 320,
    weeklyPoints: 175,
    totalStrokes: 148,
    accuracySum: 8400,
    accuracyCount: 100,
    masteredChars: ['あ', 'い', 'う', 'え', 'お'],
  },
];

export function seedDatabase(): void {
  const existingUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
  if (existingUsers.cnt === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (
        name, email, password_hash, hanko_text, hanko_color, bio,
        total_points, weekly_points, total_strokes, accuracy_sum, accuracy_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertProgress = db.prepare(`
      INSERT OR IGNORE INTO character_progress (
        user_id, char_id, script, mastery, attempts, best_accuracy, mastered
      ) VALUES (?, ?, 'hiragana', 100, 6, 92, 1)
    `);

    const defaultPass = hashPassword('sumi2026');
    for (const u of DEMO_USERS) {
      const res = insertUser.run(
        u.name,
        u.email,
        defaultPass,
        u.hankoText,
        u.hankoColor,
        u.bio,
        u.totalPoints,
        u.weeklyPoints,
        u.totalStrokes,
        u.accuracySum,
        u.accuracyCount
      );
      const userId = Number(res.lastInsertRowid);
      for (const ch of u.masteredChars) {
        insertProgress.run(userId, ch);
      }
      awardSeal(userId, 'welcome_ink', 'ختم البداية', '初', '#C83E37');
      if (u.masteredChars.length >= 5) {
        awardSeal(userId, 'vowels_master', 'إتقان حروف العلة', '音', '#162447');
      }
      if (u.totalPoints >= 1200) {
        awardSeal(userId, 'live_dojo', 'مشارك الجلسة الحية', '会', '#C83E37');
      }
    }
  }

  // Ensure male demo accounts reflect male pronouns/rank titles & unify Arabic 0-9 numerals
  db.exec(`
    UPDATE users SET gender = 'male' WHERE email IN ('omar@sumi.app', 'faisal@sumi.app', 'tariq@sumi.app');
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

    const g1 = insertGoal.run(
      'تحدي الحبر الأسبوعي: 1,000 حرف هيراغانا معاً',
      'كل حرف هيراغانا تتمرن عليه في قسم الدروس أو الجلسات المباشرة يُضاف تلقائياً للهدف المشترك للمجتمع.',
      'hiragana',
      1000,
      684,
      'ختم الحبر الجماعي',
      '墨',
      in5Days
    );
    const g2 = insertGoal.run(
      'تحدي البداية الهادئة: 300 تمرين بدقة عالية',
      'هدف تعاوني للمبتدئين للتركيز على ترتيب الخطوط الصحيح وجمال التوازن داخل المربع الياباني.',
      'all',
      300,
      218,
      'ختم التوازن',
      '和',
      in9Days
    );
    const g3 = insertGoal.run(
      'موسم الكاتاكانا: 500 حرف بالفرشاة',
      'نكتشف معاً حروف الكاتاكانا المستخدمة للكلمات الحديثة بتمارين هادئة وتدريجية.',
      'katakana',
      500,
      192,
      'ختم الفرشاة',
      '筆',
      in14Days
    );

    const firstUsers = db.prepare('SELECT id FROM users ORDER BY total_points DESC LIMIT 4').all() as Array<{ id: number }>;
    const insertContrib = db.prepare(
      'INSERT INTO goal_contributions (goal_id, user_id, amount) VALUES (?, ?, ?)'
    );
    const goalIds = [Number(g1.lastInsertRowid), Number(g2.lastInsertRowid), Number(g3.lastInsertRowid)];
    const amounts = [142, 118, 96, 68];
    firstUsers.forEach((u, idx) => {
      insertContrib.run(goalIds[0], u.id, amounts[idx] ?? 40);
      insertContrib.run(goalIds[1], u.id, Math.round((amounts[idx] ?? 40) * 0.5));
    });
  }
}
