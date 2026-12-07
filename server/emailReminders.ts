import { db, ensureUnsubscribeToken, formatSafeUser, type SafeUser } from './db.js';

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getBrevoConfig(): {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  configured: boolean;
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday (Asia/Riyadh)
  hourRiyadh: number; // 0..23 (Asia/Riyadh, UTC+3)
} {
  const apiKey = (process.env.BREVO_API_KEY ?? '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL ?? '').trim();
  const senderName = (process.env.BREVO_SENDER_NAME ?? 'سُومي | Sumi').trim();
  const rawDay = Number(process.env.WEEKLY_REMINDER_DAY ?? '0');
  const rawHour = Number(process.env.WEEKLY_REMINDER_HOUR ?? '18');
  return {
    apiKey,
    senderEmail,
    senderName,
    configured: Boolean(apiKey && senderEmail),
    dayOfWeek: Number.isFinite(rawDay) && rawDay >= 0 && rawDay <= 6 ? Math.floor(rawDay) : 0,
    hourRiyadh: Number.isFinite(rawHour) && rawHour >= 0 && rawHour <= 23 ? Math.floor(rawHour) : 18,
  };
}

/**
 * Returns current wall-clock date/time components in Asia/Riyadh (UTC+3, no DST)
 * plus a stable week key like "2026-W49" (anchored to the Sunday starting that week).
 */
export function getRiyadhClock(now = new Date()): {
  year: number;
  month: number;
  day: number;
  dayOfWeek: number; // 0=Sun..6=Sat
  hour: number;
  minute: number;
  weekKey: string;
} {
  // Asia/Riyadh is fixed UTC+3 year-round
  const riyadhMs = now.getTime() + 3 * 60 * 60 * 1000;
  const r = new Date(riyadhMs);
  const year = r.getUTCFullYear();
  const month = r.getUTCMonth() + 1;
  const day = r.getUTCDate();
  const dayOfWeek = r.getUTCDay();
  const hour = r.getUTCHours();
  const minute = r.getUTCMinutes();

  // Compute Sunday date of the current week for a rock-solid unique weekly key
  const sundayMs = Date.UTC(year, month - 1, day - dayOfWeek);
  const sunday = new Date(sundayMs);
  const sy = sunday.getUTCFullYear();
  const sm = String(sunday.getUTCMonth() + 1).padStart(2, '0');
  const sd = String(sunday.getUTCDate()).padStart(2, '0');
  const weekKey = `week-${sy}-${sm}-${sd}`;

  return { year, month, day, dayOfWeek, hour, minute, weekKey };
}

export function buildWeeklyReminderHtml(opts: {
  user: SafeUser;
  appUrl: string;
  unsubscribeUrl: string;
  isTest?: boolean;
}): { subject: string; htmlContent: string; textContent: string } {
  const { user, appUrl, unsubscribeUrl, isTest = false } = opts;
  const isMale = user.gender === 'male';
  const safeName = escapeHtml(user.name);
  const safeRank = escapeHtml(user.rankTitle);
  const safeRankJp = escapeHtml(user.rankJp);
  const lessonsUrl = `${appUrl.replace(/\/+$/, '')}/lessons`;
  const quizUrl = `${appUrl.replace(/\/+$/, '')}/quiz`;

  const greeting = isMale ? `أهلاً بك يا ${safeName}` : `أهلاً بكِ يا ${safeName}`;
  const nudge = isMale
    ? 'خمس دقائق هادئة بالفرشاة هذا الأسبوع تصنع فرقاً جميلاً في ثبات يدك وذاكرتك. افتح ورقة سُومي وتمرّن على حرفين أو ثلاثة بهدوء — باليابانية أو الكورية أو الصينية.'
    : 'خمس دقائق هادئة بالفرشاة هذا الأسبوع تصنع فرقاً جميلاً في ثبات يدكِ وذاكرتكِ. افتحي ورقة سُومي وتمرّني على حرفين أو ثلاثة بهدوء — باليابانية أو الكورية أو الصينية.';
  const ctaText = isMale ? 'ابدأ تمرينك الهادئ الآن' : 'ابدئي تمرينكِ الهادئ الآن';

  const subjectPrefix = isTest ? '[تجربة] ' : '';
  const subject = `${subjectPrefix}سُومي 墨 · موعدك الأسبوعي الهادئ مع الكتابة`;

  const htmlContent = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5EFE6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;color:#141414;direction:rtl;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5EFE6;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border-radius:24px;overflow:hidden;border:1px solid #E6DAC8;">
          <!-- Header -->
          <tr>
            <td style="background-color:#162447;padding:30px 28px;text-align:right;">
              <div style="display:inline-block;background-color:#C83E37;color:#FFFFFF;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;margin-bottom:14px;">
                سُومي · تذكير أسبوعي هادئ
              </div>
              <h1 style="margin:0 0 8px 0;font-size:24px;line-height:1.35;color:#FFFFFF;font-weight:700;">
                ${greeting}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.7;color:#E7DFD2;">
                وقت لطيف للعودة إلى الحبر وترتيب الخطوط — اليابانية · الكورية · الصينية
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px;">
              ${
                isTest
                  ? `<div style="background-color:#FFF5F4;border:1px solid #F3C4C0;border-radius:14px;padding:10px 14px;margin-bottom:18px;font-size:12px;color:#A12C26;line-height:1.6;">
                      هذه رسالة <strong>تجريبية</strong> لمعاينة شكل التذكير الأسبوعي التلقائي لمشتركي سُومي.
                    </div>`
                  : ''
              }

              <p style="margin:0 0 22px 0;font-size:15px;line-height:1.85;color:#2A2A2A;">
                ${nudge}
              </p>

              <!-- Personal Progress Snapshot -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6F0;border:1px solid #EAE0D0;border-radius:18px;margin-bottom:24px;">
                <tr>
                  <td style="padding:18px 16px;">
                    <div style="font-size:12px;font-weight:700;color:#162447;margin-bottom:12px;">
                      ملخص تقدمك حتى الآن · ${safeRank} (${safeRankJp})
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="33%" align="center" style="padding:8px 4px;background-color:#FFFFFF;border-radius:12px;border:1px solid #EFE7DA;">
                          <div style="font-size:20px;font-weight:800;color:#C83E37;">${user.masteredCount}</div>
                          <div style="font-size:11px;color:#666666;margin-top:3px;">حرف متقن</div>
                        </td>
                        <td width="4%"></td>
                        <td width="33%" align="center" style="padding:8px 4px;background-color:#FFFFFF;border-radius:12px;border:1px solid #EFE7DA;">
                          <div style="font-size:20px;font-weight:800;color:#162447;">${user.totalPoints.toLocaleString('en-US')}</div>
                          <div style="font-size:11px;color:#666666;margin-top:3px;">نقطة إتقان</div>
                        </td>
                        <td width="4%"></td>
                        <td width="26%" align="center" style="padding:8px 4px;background-color:#FFFFFF;border-radius:12px;border:1px solid #EFE7DA;">
                          <div style="font-size:20px;font-weight:800;color:#162447;">${user.avgAccuracy}%</div>
                          <div style="font-size:11px;color:#666666;margin-top:3px;">متوسط الدقة</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Primary CTA -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="padding-bottom:14px;">
                    <a href="${lessonsUrl}" style="display:inline-block;background-color:#C83E37;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:700;padding:14px 30px;border-radius:14px;">
                      ${ctaText}
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="${quizUrl}" style="font-size:13px;color:#162447;text-decoration:underline;font-weight:600;">
                      أو اختبر ذاكرتك في بطاقات الكتابة ←
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF6F0;border-top:1px solid #EAE0D0;padding:18px 24px;text-align:center;font-size:11px;color:#6B6B6B;line-height:1.8;">
              <div>سُومي (Sumi) — تعلم الكتابة اليابانية والكورية والصينية بهدوء</div>
              <div style="margin-top:6px;">
                لا ترغب في استقبال التذكير الأسبوعي؟
                <a href="${unsubscribeUrl}" style="color:#162447;text-decoration:underline;font-weight:600;">إيقاف التذكير بنقرة واحدة</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textContent = [
    greeting,
    '',
    nudge,
    '',
    `ملخص تقدمك: ${user.masteredCount} حرف متقن · ${user.totalPoints} نقطة · متوسط الدقة ${user.avgAccuracy}%`,
    `تابع دروسك: ${lessonsUrl}`,
    `اختبر نفسك: ${quizUrl}`,
    '',
    `لإيقاف التذكير الأسبوعي: ${unsubscribeUrl}`,
  ].join('\n');

  return { subject, htmlContent, textContent };
}

export async function sendWeeklyReminderToUser(opts: {
  user: SafeUser;
  appUrl: string;
  isTest?: boolean;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const cfg = getBrevoConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      error: 'إعدادات Brevo غير مكتملة (يرجى ضبط BREVO_API_KEY و BREVO_SENDER_EMAIL).',
    };
  }

  const cleanEmail = opts.user.email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@') || cleanEmail.endsWith('@sumi.local') || cleanEmail.endsWith('@sumi.app')) {
    return { ok: false, error: 'بريد إلكتروني غير صالح للإرسال.' };
  }

  const token = ensureUnsubscribeToken(opts.user.id);
  const baseUrl = opts.appUrl.replace(/\/+$/, '');
  const unsubscribeUrl = `${baseUrl}/api/reminders/unsubscribe?token=${encodeURIComponent(token)}`;
  const { subject, htmlContent, textContent } = buildWeeklyReminderHtml({
    user: opts.user,
    appUrl: baseUrl,
    unsubscribeUrl,
    isTest: opts.isTest,
  });

  try {
    const res = await fetch(BREVO_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': cfg.apiKey,
      },
      body: JSON.stringify({
        sender: { name: cfg.senderName, email: cfg.senderEmail },
        to: [{ email: cleanEmail, name: opts.user.name }],
        subject,
        htmlContent,
        textContent,
        headers: {
          'List-Unsubscribe': `<${unsubscribeUrl}>`,
        },
        tags: [opts.isTest ? 'sumi-weekly-test' : 'sumi-weekly-reminder'],
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      messageId?: string;
      message?: string;
      code?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        error: data.message || `Brevo HTTP ${res.status}`,
      };
    }

    if (!opts.isTest) {
      db.prepare(`UPDATE users SET last_reminder_sent_at = datetime('now') WHERE id = ?`).run(
        opts.user.id
      );
    }

    return { ok: true, messageId: data.messageId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'تعذر الاتصال بخدمة Brevo.',
    };
  }
}

let batchRunning = false;

export async function runWeeklyReminderBatch(opts: {
  appUrl: string;
  triggeredBy: 'scheduler' | 'manual';
  weekKey?: string;
}): Promise<{ skipped?: boolean; sent: number; failed: number; weekKey: string }> {
  const cfg = getBrevoConfig();
  const clock = getRiyadhClock();
  const weekKey = opts.weekKey ?? clock.weekKey;

  if (!cfg.configured || batchRunning) {
    return { skipped: true, sent: 0, failed: 0, weekKey };
  }

  const existingRun = db
    .prepare('SELECT id FROM email_reminder_runs WHERE week_key = ?')
    .get(weekKey);
  if (existingRun) {
    return { skipped: true, sent: 0, failed: 0, weekKey };
  }

  batchRunning = true;
  let sent = 0;
  let failed = 0;

  try {
    // Claim this week immediately to prevent duplicate runs across concurrent triggers
    db.prepare(
      `INSERT INTO email_reminder_runs (week_key, sent_count, failed_count, triggered_by)
       VALUES (?, 0, 0, ?)`
    ).run(weekKey, opts.triggeredBy);

    const rows = db
      .prepare(
        `SELECT * FROM users
         WHERE COALESCE(weekly_reminder_opt_in, 1) = 1
           AND email LIKE '%@%'
           AND email NOT LIKE '%@sumi.local'
           AND email NOT LIKE '%@sumi.app'`
      )
      .all() as Array<Record<string, unknown>>;

    for (const row of rows) {
      const safeUser = formatSafeUser(row);
      const res = await sendWeeklyReminderToUser({
        user: safeUser,
        appUrl: opts.appUrl,
        isTest: false,
      });
      if (res.ok) sent += 1;
      else {
        failed += 1;
        console.warn(`[Sumi Reminders] Failed for ${safeUser.email}: ${res.error}`);
      }
      // Small polite delay between transactional calls
      await new Promise((r) => setTimeout(r, 150));
    }

    db.prepare(
      `UPDATE email_reminder_runs SET sent_count = ?, failed_count = ? WHERE week_key = ?`
    ).run(sent, failed, weekKey);

    console.log(
      `[Sumi Reminders] Weekly batch ${weekKey} completed: sent=${sent}, failed=${failed}`
    );
    return { sent, failed, weekKey };
  } catch (err) {
    console.error('[Sumi Reminders] Batch error:', err);
    return { sent, failed, weekKey };
  } finally {
    batchRunning = false;
  }
}

export function startWeeklyReminderScheduler(): void {
  const checkAndRun = () => {
    const cfg = getBrevoConfig();
    if (!cfg.configured) return;

    const clock = getRiyadhClock();
    // Run once the scheduled day & hour in Asia/Riyadh has been reached for this week
    const isDueToday =
      clock.dayOfWeek === cfg.dayOfWeek && clock.hour >= cfg.hourRiyadh;
    if (!isDueToday) return;

    const appUrl =
      (process.env.APP_BASE_URL ?? '').trim().replace(/\/+$/, '') ||
      'https://sumi-japanese.up.railway.app';

    void runWeeklyReminderBatch({
      appUrl,
      triggeredBy: 'scheduler',
      weekKey: clock.weekKey,
    });
  };

  // Check 30s after startup, then every 15 minutes
  setTimeout(checkAndRun, 30_000).unref();
  setInterval(checkAndRun, 15 * 60 * 1000).unref();
}
