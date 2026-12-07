import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { WebSocketServer } from 'ws';
import {
  db,
  hashPassword,
  verifyPassword,
  createSessionToken,
  formatSafeUser,
  awardSeal,
  type SafeUser,
} from './db.js';
import { seedDatabase } from './seed.js';
import { liveEngine, type LiveMode, type LiveScope } from './liveEngine.js';
import {
  getBrevoConfig,
  sendWeeklyReminderToUser,
  startWeeklyReminderScheduler,
} from './emailReminders.js';

// Load local .env file if present (without overriding existing process.env vars)
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

seedDatabase();

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT ?? 3456);

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '4mb' }));

interface AuthedRequest extends express.Request {
  user?: SafeUser | null;
}

function getUserFromRequest(req: express.Request): SafeUser | null {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7).trim()
    : undefined;
  const token = req.cookies?.sumi_session || bearer;
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > datetime('now')`
    )
    .get(token) as Record<string, unknown> | undefined;

  if (!row) return null;
  return formatSafeUser(row);
}

app.use((req: AuthedRequest, _res, next) => {
  req.user = getUserFromRequest(req);
  next();
});

// ---------------- AUTH ----------------
app.get('/api/auth/me', (req: AuthedRequest, res) => {
  res.json({ user: req.user ?? null });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, hankoText, hankoColor, gender } = req.body ?? {};
  const cleanName = String(name ?? '').trim();
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  const cleanPass = String(password ?? '');
  const cleanGender = gender === 'male' ? 'male' : 'female';

  if (cleanName.length < 2) {
    res.status(400).json({ error: 'يرجى كتابة الاسم (حرفان على الأقل).' });
    return;
  }
  if (!cleanEmail.includes('@')) {
    res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
    return;
  }
  if (cleanPass.length < 6) {
    res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    res.status(409).json({ error: 'هذا البريد الإلكتروني مسجل مسبقاً. يمكنك تسجيل الدخول.' });
    return;
  }

  const sealText = String(hankoText ?? '墨').trim().slice(0, 2) || '墨';
  const sealColor = ['#C83E37', '#162447', '#141414'].includes(hankoColor)
    ? hankoColor
    : '#C83E37';

  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, hanko_text, hanko_color, gender)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(cleanName, cleanEmail, hashPassword(cleanPass), sealText, sealColor, cleanGender);

  const userId = Number(result.lastInsertRowid);
  awardSeal(userId, 'welcome_ink', 'ختم البداية', '初', '#C83E37');

  const token = createSessionToken(userId);
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;

  res.cookie('sumi_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  res.status(201).json({ user: formatSafeUser(row), token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  const cleanPass = String(password ?? '');

  const row = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(cleanEmail) as Record<string, unknown> | undefined;

  if (!row || !verifyPassword(cleanPass, String(row.password_hash))) {
    res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
    return;
  }

  const token = createSessionToken(Number(row.id));
  res.cookie('sumi_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  res.json({ user: formatSafeUser(row), token });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies?.sumi_session;
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.clearCookie('sumi_session');
  res.json({ ok: true });
});

// ---------------- OAUTH (LINKEDIN & GOOGLE) ----------------
function getRequestBaseUrl(req: express.Request): string {
  const explicit = process.env.APP_BASE_URL?.trim().replace(/\/+$/, '');
  if (explicit) return explicit;
  const protoHeader = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
  const proto = protoHeader || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function upsertOAuthUser(opts: {
  provider: 'linkedin' | 'google';
  providerId: string;
  email: string;
  name: string;
}): number {
  const idCol = opts.provider === 'linkedin' ? 'linkedin_id' : 'google_id';
  const cleanEmail = opts.email.trim().toLowerCase();
  const cleanName = opts.name.trim().slice(0, 40) || 'متعلم سُومي';

  const byProvider = db
    .prepare(`SELECT id FROM users WHERE ${idCol} = ?`)
    .get(opts.providerId) as { id: number } | undefined;
  if (byProvider) return Number(byProvider.id);

  const byEmail = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(cleanEmail) as { id: number } | undefined;
  if (byEmail) {
    db.prepare(`UPDATE users SET ${idCol} = ? WHERE id = ?`).run(opts.providerId, byEmail.id);
    return Number(byEmail.id);
  }

  const randomPass = hashPassword(crypto.randomBytes(24).toString('hex'));
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, hanko_text, hanko_color, ${idCol})
       VALUES (?, ?, ?, '桜', '#C83E37', ?)`
    )
    .run(cleanName, cleanEmail, randomPass, opts.providerId);

  const userId = Number(result.lastInsertRowid);
  awardSeal(userId, 'welcome_ink', 'ختم البداية', '初', '#C83E37');
  return userId;
}

app.get('/api/auth/providers', (_req, res) => {
  res.json({
    linkedin: Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET),
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  });
});

app.get('/api/auth/linkedin', (req, res) => {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    res.redirect('/?authError=' + encodeURIComponent('تسجيل الدخول عبر LinkedIn غير مفعّل بعد.'));
    return;
  }

  const state = crypto.randomBytes(20).toString('hex');
  const redirectUri = `${getRequestBaseUrl(req)}/api/auth/linkedin/callback`;

  res.cookie('sumi_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: 'openid profile email',
  });

  res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`);
});

app.get('/api/auth/linkedin/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query;
  const savedState = req.cookies?.sumi_oauth_state;
  res.clearCookie('sumi_oauth_state');

  if (error) {
    const msg = String(error_description || 'تم إلغاء تسجيل الدخول عبر LinkedIn.');
    res.redirect('/?authError=' + encodeURIComponent(msg));
    return;
  }

  if (!code || !state || !savedState || String(state) !== String(savedState)) {
    res.redirect(
      '/?authError=' + encodeURIComponent('انتهت جلسة التحقق من LinkedIn. يرجى المحاولة مرة أخرى.')
    );
    return;
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID ?? '';
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET ?? '';
  const redirectUri = `${getRequestBaseUrl(req)}/api/auth/linkedin/callback`;

  try {
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    const tokenData = (await tokenRes.json()) as { access_token?: string; error_description?: string };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || 'تعذر الحصول على رمز الدخول من LinkedIn.');
    }

    const userRes = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await userRes.json()) as {
      sub?: string;
      name?: string;
      given_name?: string;
      family_name?: string;
      email?: string;
    };

    if (!userRes.ok || !profile.sub) {
      throw new Error('تعذر قراءة بيانات الحساب من LinkedIn.');
    }

    const fullName =
      profile.name ||
      [profile.given_name, profile.family_name].filter(Boolean).join(' ') ||
      'عضو LinkedIn';
    const email = profile.email || `linkedin_${profile.sub}@sumi.local`;

    const userId = upsertOAuthUser({
      provider: 'linkedin',
      providerId: profile.sub,
      email,
      name: fullName,
    });

    const sessionToken = createSessionToken(userId);
    res.cookie('sumi_session', sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.redirect('/?login=linkedin');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'تعذر إكمال تسجيل الدخول عبر LinkedIn.';
    res.redirect('/?authError=' + encodeURIComponent(msg));
  }
});

app.get('/api/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    res.redirect('/?authError=' + encodeURIComponent('تسجيل الدخول عبر Google غير مفعّل بعد.'));
    return;
  }

  const state = crypto.randomBytes(20).toString('hex');
  const redirectUri = `${getRequestBaseUrl(req)}/api/auth/google/callback`;

  res.cookie('sumi_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: 'openid email profile',
    prompt: 'select_account',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code, state, error } = req.query;
  const savedState = req.cookies?.sumi_oauth_state;
  res.clearCookie('sumi_oauth_state');

  if (error || !code || !state || !savedState || String(state) !== String(savedState)) {
    res.redirect('/?authError=' + encodeURIComponent('تعذر التحقق من حساب Google.'));
    return;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID ?? '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? '';
  const redirectUri = `${getRequestBaseUrl(req)}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error('تعذر الحصول على رمز الدخول من Google.');
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await userRes.json()) as { sub?: string; name?: string; email?: string };
    if (!userRes.ok || !profile.sub || !profile.email) {
      throw new Error('تعذر قراءة بيانات الحساب من Google.');
    }

    const userId = upsertOAuthUser({
      provider: 'google',
      providerId: profile.sub,
      email: profile.email,
      name: profile.name || profile.email.split('@')[0],
    });

    const sessionToken = createSessionToken(userId);
    res.cookie('sumi_session', sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.redirect('/?login=google');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'تعذر إكمال تسجيل الدخول عبر Google.';
    res.redirect('/?authError=' + encodeURIComponent(msg));
  }
});

app.patch('/api/profile', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' });
    return;
  }
  const { name, bio, hankoText, hankoColor, gender, weeklyReminderOptIn } = req.body ?? {};
  const cleanName = String(name ?? req.user.name).trim().slice(0, 40) || req.user.name;
  const cleanBio = String(bio ?? req.user.bio).trim().slice(0, 140);
  const cleanSeal = String(hankoText ?? req.user.hankoText).trim().slice(0, 2) || req.user.hankoText;
  const cleanColor = ['#C83E37', '#162447', '#141414'].includes(hankoColor)
    ? hankoColor
    : req.user.hankoColor;
  const cleanGender = gender === 'male' ? 'male' : gender === 'female' ? 'female' : req.user.gender;
  const cleanReminderOptIn =
    typeof weeklyReminderOptIn === 'boolean'
      ? weeklyReminderOptIn
        ? 1
        : 0
      : req.user.weeklyReminderOptIn
        ? 1
        : 0;

  db.prepare(
    `UPDATE users
     SET name = ?, bio = ?, hanko_text = ?, hanko_color = ?, gender = ?, weekly_reminder_opt_in = ?
     WHERE id = ?`
  ).run(cleanName, cleanBio, cleanSeal, cleanColor, cleanGender, cleanReminderOptIn, req.user.id);

  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id) as Record<string, unknown>;
  res.json({ user: formatSafeUser(row) });
});

// ---------------- WEEKLY EMAIL REMINDERS (BREVO) ----------------
const lastTestEmailByUser = new Map<number, number>();

app.get('/api/reminders/status', (_req, res) => {
  const cfg = getBrevoConfig();
  res.json({
    configured: cfg.configured,
    dayOfWeek: cfg.dayOfWeek,
    hourRiyadh: cfg.hourRiyadh,
  });
});

app.post('/api/reminders/test', async (req: AuthedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' });
    return;
  }
  const lastAt = lastTestEmailByUser.get(req.user.id) ?? 0;
  if (Date.now() - lastAt < 45_000) {
    res.status(429).json({ error: 'يرجى الانتظار قليلاً قبل إرسال رسالة تجريبية أخرى.' });
    return;
  }
  const appUrl = getRequestBaseUrl(req);
  const result = await sendWeeklyReminderToUser({
    user: req.user,
    appUrl,
    isTest: true,
  });
  if (!result.ok) {
    res.status(502).json({ error: result.error || 'تعذر إرسال الرسالة التجريبية.' });
    return;
  }
  lastTestEmailByUser.set(req.user.id, Date.now());
  res.json({ ok: true, messageId: result.messageId });
});

function renderUnsubscribePage(opts: {
  title: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${opts.title} — سُومي</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F5EFE6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;padding:20px;color:#141414;">
  <div style="max-width:460px;width:100%;background:#FFFFFF;border:1px solid #E6DAC8;border-radius:24px;padding:32px 28px;text-align:center;">
    <div style="width:48px;height:48px;border-radius:14px;background:#162447;color:#FFFFFF;font-size:22px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px;">墨</div>
    <h1 style="margin:0 0 10px 0;font-size:21px;color:#162447;">${opts.title}</h1>
    <p style="margin:0 0 22px 0;font-size:14px;line-height:1.8;color:#555555;">${opts.body}</p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
      <a href="/" style="display:inline-block;padding:11px 22px;border-radius:12px;background:#162447;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;">العودة إلى سُومي</a>
      ${
        opts.actionUrl && opts.actionLabel
          ? `<a href="${opts.actionUrl}" style="display:inline-block;padding:11px 20px;border-radius:12px;background:#F5EFE6;border:1px solid #E2D6C5;color:#162447;text-decoration:none;font-size:13px;font-weight:700;">${opts.actionLabel}</a>`
          : ''
      }
    </div>
  </div>
</body>
</html>`;
}

app.get('/api/reminders/unsubscribe', (req, res) => {
  const token = String(req.query.token ?? '').trim();
  const row = token
    ? (db
        .prepare('SELECT id, name FROM users WHERE reminder_unsubscribe_token = ?')
        .get(token) as { id: number; name: string } | undefined)
    : undefined;

  if (!row) {
    res
      .status(404)
      .send(
        renderUnsubscribePage({
          title: 'الرابط غير صالح',
          body: 'تعذر التحقق من رابط إلغاء الاشتراك. يمكنك تعديل تفضيلات التذكير مباشرة من صفحة ملفي ولوحتي داخل سُومي.',
        })
      );
    return;
  }

  db.prepare('UPDATE users SET weekly_reminder_opt_in = 0 WHERE id = ?').run(row.id);
  res.send(
    renderUnsubscribePage({
      title: 'تم إيقاف التذكير الأسبوعي',
      body: 'تم إيقاف رسائل التذكير الأسبوعية لبريدك الإلكتروني بنجاح. يمكنك إعادة تفعيلها في أي وقت.',
      actionLabel: 'إعادة التفعيل',
      actionUrl: `/api/reminders/resubscribe?token=${encodeURIComponent(token)}`,
    })
  );
});

app.get('/api/reminders/resubscribe', (req, res) => {
  const token = String(req.query.token ?? '').trim();
  const row = token
    ? (db
        .prepare('SELECT id FROM users WHERE reminder_unsubscribe_token = ?')
        .get(token) as { id: number } | undefined)
    : undefined;

  if (!row) {
    res
      .status(404)
      .send(
        renderUnsubscribePage({
          title: 'الرابط غير صالح',
          body: 'تعذر التحقق من الرابط. يمكنك تفعيل التذكير الأسبوعي من صفحة ملفي ولوحتي.',
        })
      );
    return;
  }

  db.prepare('UPDATE users SET weekly_reminder_opt_in = 1 WHERE id = ?').run(row.id);
  res.send(
    renderUnsubscribePage({
      title: 'تم إعادة تفعيل التذكير الأسبوعي',
      body: 'يسعدنا استمرار رحلتك معنا! ستصلك رسالة تذكير هادئة واحدة أسبوعياً لمتابعة التدريب.',
    })
  );
});

app.delete('/api/account', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' });
    return;
  }

  const confirm = String(req.body?.confirm ?? '').trim();
  if (confirm !== 'حذف' && confirm.toUpperCase() !== 'DELETE') {
    res.status(400).json({ error: 'يرجى كتابة كلمة «حذف» لتأكيد حذف الحساب نهائياً.' });
    return;
  }

  const userId = req.user.id;
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM character_progress WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM practice_logs WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM goal_contributions WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_seals WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'تعذر حذف الحساب حالياً، يرجى المحاولة مرة أخرى.' });
    return;
  }

  res.clearCookie('sumi_session');
  res.json({ ok: true });
});

// ---------------- PROGRESS & PRACTICE ----------------
app.get('/api/progress', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.json({ progress: [], recentLogs: [], seals: [] });
    return;
  }

  const progress = db
    .prepare(
      `SELECT char_id as charId, script, mastery, attempts, best_accuracy as bestAccuracy,
              mastered, last_practiced_at as lastPracticedAt
       FROM character_progress WHERE user_id = ?`
    )
    .all(req.user.id);

  const recentLogs = db
    .prepare(
      `SELECT id, char_id as charId, script, mode, accuracy, strokes_count as strokesCount,
              points_earned as pointsEarned, created_at as createdAt
       FROM practice_logs WHERE user_id = ?
       ORDER BY id DESC LIMIT 12`
    )
    .all(req.user.id);

  const seals = db
    .prepare(
      `SELECT seal_key as sealKey, title, kanji, color, earned_at as earnedAt
       FROM user_seals WHERE user_id = ? ORDER BY id DESC`
    )
    .all(req.user.id);

  res.json({ progress, recentLogs, seals });
});

app.post('/api/practice', (req: AuthedRequest, res) => {
  const { charId, script, mode, accuracy, strokesCount } = req.body ?? {};
  const cleanChar = String(charId ?? '').trim();
  const validScripts = ['hiragana', 'katakana', 'hangul_consonants', 'hangul_vowels', 'hanzi'];
  const cleanScript = validScripts.includes(String(script)) ? String(script) : 'hiragana';
  const cleanMode = ['trace', 'memory', 'free'].includes(mode) ? mode : 'trace';
  const cleanAcc = Math.max(0, Math.min(100, Math.round(Number(accuracy ?? 0))));
  const cleanStrokes = Math.max(1, Math.min(20, Math.round(Number(strokesCount ?? 1))));

  if (!cleanChar) {
    res.status(400).json({ error: 'الحرف مطلوب.' });
    return;
  }

  if (!req.user) {
    res.json({
      saved: false,
      pointsEarned: 0,
      accuracy: cleanAcc,
      previousBest: 0,
      bestAccuracy: cleanAcc,
      improved: true,
      isFirstAttempt: true,
      newSeals: [],
    });
    return;
  }

  const existing = db
    .prepare('SELECT mastery, attempts, best_accuracy FROM character_progress WHERE user_id = ? AND char_id = ?')
    .get(req.user.id, cleanChar) as
    | { mastery: number; attempts: number; best_accuracy: number }
    | undefined;

  const previousBest = existing?.best_accuracy ?? 0;
  const isFirstAttempt = previousBest === 0;
  const improved = cleanAcc > previousBest;
  const nextBest = Math.max(previousBest, cleanAcc);
  // Mastery reflects genuine personal-best accuracy (never inflates randomly on lower scores!)
  const nextMastery = nextBest;
  const nextAttempts = (existing?.attempts ?? 0) + 1;
  const isMastered = nextMastery >= 85 ? 1 : 0;

  // Award mastery points ONLY when setting a first score or beating your personal best
  const modeBonus = cleanMode === 'memory' ? 1.4 : cleanMode === 'free' ? 1.15 : 1.0;
  const delta = Math.max(0, nextBest - previousBest);
  const pointsEarned = improved
    ? Math.max(12, Math.round((delta * 1.35 + cleanAcc * 0.25) * modeBonus))
    : 0;

  db.prepare(
    `INSERT INTO character_progress (user_id, char_id, script, mastery, attempts, best_accuracy, mastered, last_practiced_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, char_id) DO UPDATE SET
       mastery = excluded.mastery,
       attempts = excluded.attempts,
       best_accuracy = excluded.best_accuracy,
       mastered = excluded.mastered,
       last_practiced_at = datetime('now')`
  ).run(req.user.id, cleanChar, cleanScript, nextMastery, nextAttempts, nextBest, isMastered);

  db.prepare(
    `INSERT INTO practice_logs (user_id, char_id, script, mode, accuracy, strokes_count, points_earned)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(req.user.id, cleanChar, cleanScript, cleanMode, cleanAcc, cleanStrokes, pointsEarned);

  db.prepare(
    `UPDATE users
     SET total_points = total_points + ?,
         weekly_points = weekly_points + ?,
         total_strokes = total_strokes + ?,
         accuracy_sum = accuracy_sum + ?,
         accuracy_count = accuracy_count + 1
     WHERE id = ?`
  ).run(pointsEarned, pointsEarned, cleanStrokes, cleanAcc, req.user.id);

  // Automatically contribute to matching collaborative goals!
  const matchingGoals = db
    .prepare(
      `SELECT id, badge_name, badge_kanji FROM collaborative_goals
       WHERE script_filter = 'all' OR script_filter = ?`
    )
    .all(cleanScript) as Array<{ id: number; badge_name: string; badge_kanji: string }>;

  const incGoal = db.prepare('UPDATE collaborative_goals SET current_count = current_count + 1 WHERE id = ?');
  const logContrib = db.prepare(
    'INSERT INTO goal_contributions (goal_id, user_id, amount) VALUES (?, ?, 1)'
  );
  for (const g of matchingGoals) {
    incGoal.run(g.id);
    logContrib.run(g.id, req.user.id);
  }

  // Check milestone Hanko seals
  const newSeals: Array<{ title: string; kanji: string }> = [];
  const masteredCountRow = db
    .prepare('SELECT COUNT(*) as cnt FROM character_progress WHERE user_id = ? AND mastered = 1')
    .get(req.user.id) as { cnt: number };

  if (masteredCountRow.cnt >= 5 && awardSeal(req.user.id, 'five_mastered', 'إتقان 5 حروف', '五', '#162447')) {
    newSeals.push({ title: 'إتقان 5 حروف', kanji: '五' });
  }
  if (cleanAcc >= 92 && awardSeal(req.user.id, 'precise_brush', 'دقة الفرشاة', '精', '#C83E37')) {
    newSeals.push({ title: 'دقة الفرشاة', kanji: '精' });
  }
  if (cleanMode === 'memory' && cleanAcc >= 80 && awardSeal(req.user.id, 'memory_ink', 'كتابة من الذاكرة', '心', '#141414')) {
    newSeals.push({ title: 'كتابة من الذاكرة', kanji: '心' });
  }

  const updatedRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id) as Record<string, unknown>;

  res.json({
    saved: true,
    pointsEarned,
    mastery: nextMastery,
    mastered: Boolean(isMastered),
    accuracy: cleanAcc,
    previousBest,
    bestAccuracy: nextBest,
    improved,
    isFirstAttempt,
    newSeals,
    user: formatSafeUser(updatedRow),
  });
});

// ---------------- LEADERBOARD ----------------
app.get('/api/leaderboard', (req: AuthedRequest, res) => {
  const period = req.query.period === 'weekly' ? 'weekly' : 'all';
  const orderCol = period === 'weekly' ? 'weekly_points' : 'total_points';

  const rows = db
    .prepare(`SELECT * FROM users ORDER BY ${orderCol} DESC, total_strokes DESC LIMIT 30`)
    .all() as Array<Record<string, unknown>>;

  const entries = rows.map((row, idx) => ({
    rank: idx + 1,
    ...formatSafeUser(row),
    isCurrentUser: req.user ? Number(row.id) === req.user.id : false,
  }));

  res.json({ period, entries });
});

// ---------------- COLLABORATIVE GOALS ----------------
app.get('/api/goals', (req: AuthedRequest, res) => {
  const goals = db
    .prepare(
      `SELECT id, title, description, script_filter as scriptFilter,
              target_count as targetCount, current_count as currentCount,
              badge_name as badgeName, badge_kanji as badgeKanji, ends_at as endsAt
       FROM collaborative_goals ORDER BY id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  const topContributorsStmt = db.prepare(`
    SELECT u.name, u.hanko_text as hankoText, u.hanko_color as hankoColor, SUM(gc.amount) as total
    FROM goal_contributions gc
    JOIN users u ON u.id = gc.user_id
    WHERE gc.goal_id = ?
    GROUP BY u.id
    ORDER BY total DESC
    LIMIT 3
  `);

  const userContribStmt = db.prepare(
    'SELECT COALESCE(SUM(amount), 0) as total FROM goal_contributions WHERE goal_id = ? AND user_id = ?'
  );

  const enriched = goals.map((g) => {
    const goalId = Number(g.id);
    const myContrib = req.user
      ? Number((userContribStmt.get(goalId, req.user.id) as { total: number }).total)
      : 0;
    return {
      ...g,
      topContributors: topContributorsStmt.all(goalId),
      myContribution: myContrib,
    };
  });

  res.json({ goals: enriched });
});

// ---------------- LIVE EVENTS (KAHOOT + SLIDO) ----------------
app.get('/api/live/rooms', (_req, res) => {
  const recentHistory = db
    .prepare(
      `SELECT code, title, host_name as hostName, participants_count as participantsCount,
              winner_name as winnerName, created_at as createdAt
       FROM live_rooms_history ORDER BY id DESC LIMIT 5`
    )
    .all();
  res.json({ rooms: liveEngine.listRooms(), recentHistory });
});

app.post('/api/live/rooms', (req: AuthedRequest, res) => {
  const { title, mode, scope, roundCount, roundDurationSec, guestName, clientId } = req.body ?? {};
  const hostName = req.user?.name || String(guestName ?? 'مضيف الجلسة').trim() || 'مضيف الجلسة';
  const hostId = req.user ? `user-${req.user.id}` : String(clientId || `guest-${Date.now()}`);

  const validMode: LiveMode = ['mixed', 'writing', 'quiz'].includes(mode) ? mode : 'mixed';
  const validScope: LiveScope = ['hiragana_basics', 'hiragana_more', 'katakana_basics'].includes(scope)
    ? scope
    : 'hiragana_basics';

  const room = liveEngine.createRoom({
    title: String(title ?? '').trim() || 'جلسة كتابة وتحدي مباشرة',
    hostId,
    hostName,
    hostHankoText: req.user?.hankoText ?? '墨',
    hostHankoColor: req.user?.hankoColor ?? '#C83E37',
    hostUserId: req.user?.id ?? null,
    mode: validMode,
    scope: validScope,
    roundCount: Math.max(3, Math.min(10, Number(roundCount ?? 5))),
    roundDurationSec: Math.max(15, Math.min(60, Number(roundDurationSec ?? 25))),
  });

  res.status(201).json({
    room: liveEngine.serializeRoom(room),
    participantId: hostId,
  });
});

app.get('/api/live/rooms/:code', (req, res) => {
  const room = liveEngine.getRoom(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'لم يتم العثور على غرفة بهذا الرمز.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/join', (req: AuthedRequest, res) => {
  const { guestName, clientId } = req.body ?? {};
  const participantId = req.user ? `user-${req.user.id}` : String(clientId || `guest-${Date.now()}`);
  const name = req.user?.name || String(guestName ?? '').trim() || 'متعلم ضيف';

  const room = liveEngine.joinRoom(String(req.params.code), {
    id: participantId,
    userId: req.user?.id ?? null,
    name,
    hankoText: req.user?.hankoText ?? '筆',
    hankoColor: req.user?.hankoColor ?? '#162447',
  });

  if (!room) {
    res.status(404).json({ error: 'رمز الغرفة غير صحيح أو انتهت الجلسة.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room), participantId });
});

app.post('/api/live/rooms/:code/bots', (req, res) => {
  const room = liveEngine.addDemoClassmates(String(req.params.code));
  if (!room) {
    res.status(404).json({ error: 'الغرفة غير موجودة.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/start', (req, res) => {
  const room = liveEngine.startSession(String(req.params.code));
  if (!room) {
    res.status(404).json({ error: 'الغرفة غير موجودة.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/next', (req, res) => {
  const room = liveEngine.nextStep(String(req.params.code));
  if (!room) {
    res.status(404).json({ error: 'الغرفة غير موجودة.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/answer', (req: AuthedRequest, res) => {
  const { participantId, optionId, accuracy, drawingDataUrl } = req.body ?? {};
  const pid = req.user ? `user-${req.user.id}` : String(participantId ?? '');
  const room = liveEngine.submitAnswer(String(req.params.code), pid, {
    optionId,
    accuracy,
    drawingDataUrl,
  });
  if (!room) {
    res.status(400).json({ error: 'تعذر إرسال الإجابة في هذه اللحظة.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/poll/vote', (req: AuthedRequest, res) => {
  const { participantId, optionId } = req.body ?? {};
  const pid = req.user ? `user-${req.user.id}` : String(participantId ?? 'anon');
  const room = liveEngine.votePoll(String(req.params.code), pid, String(optionId ?? ''));
  if (!room) {
    res.status(404).json({ error: 'الغرفة غير موجودة.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/poll', (req, res) => {
  const { question, options } = req.body ?? {};
  const room = liveEngine.createPoll(
    String(req.params.code),
    String(question ?? ''),
    Array.isArray(options) ? options.map(String) : []
  );
  if (!room) {
    res.status(400).json({ error: 'يرجى كتابة السؤال وخيارين على الأقل.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/qa', (req: AuthedRequest, res) => {
  const { authorName, text } = req.body ?? {};
  const name = req.user?.name || String(authorName ?? 'مشارك').trim() || 'مشارك';
  const hanko = req.user?.hankoText || '筆';
  const room = liveEngine.postQuestion(String(req.params.code), name, hanko, String(text ?? ''));
  if (!room) {
    res.status(400).json({ error: 'يرجى كتابة رسالة أو سؤال.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

app.post('/api/live/rooms/:code/qa/:questionId/upvote', (req: AuthedRequest, res) => {
  const { participantId } = req.body ?? {};
  const voterId = req.user ? `user-${req.user.id}` : String(participantId ?? 'anon');
  const room = liveEngine.upvoteQuestion(
    String(req.params.code),
    String(req.params.questionId),
    voterId
  );
  if (!room) {
    res.status(404).json({ error: 'غير موجود.' });
    return;
  }
  res.json({ room: liveEngine.serializeRoom(room) });
});

// Serve built frontend in production
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url ?? '/ws', `http://${req.headers.host ?? 'localhost'}`);
  const roomCode = url.searchParams.get('room');
  if (roomCode) {
    liveEngine.subscribeSocket(roomCode, ws);
    ws.on('close', () => {
      liveEngine.unsubscribeSocket(roomCode, ws);
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Sumi API & Live WebSocket server listening on http://0.0.0.0:${PORT}`);
  startWeeklyReminderScheduler();
});
