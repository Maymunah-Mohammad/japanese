import React, { useState } from 'react';
import { ShieldCheck, FileText, ExternalLink, X } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useLearningLang } from '../lib/learningLang';
import { BotanicalDecor } from './BotanicalDecor';

type LegalDoc = 'privacy' | 'terms' | null;

const LINKEDIN_URL = 'https://www.linkedin.com/in/maymunah-aldeghaither-1a6700201';

export const Footer: React.FC = () => {
  const { isEn, L } = useLang();
  const { learningLang } = useLearningLang();
  const [openDoc, setOpenDoc] = useState<LegalDoc>(null);

  return (
    <>
      <footer className="mt-12 bg-white border-t border-washi-border pb-24 md:pb-8 relative overflow-hidden">
        <BotanicalDecor lang={learningLang} placement="footer" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Brand Column */}
            <div className="md:col-span-5 flex items-center gap-3.5">
              <img
                src="/logo.png"
                alt={L('شعار سُومي', 'Sumi Logo')}
                className="w-16 h-16 object-contain shrink-0"
              />
              <div className="space-y-1">
                <div className="font-bold text-navy text-base leading-tight">
                  {L(
                    'سُومي — تعلم الكتابة اليابانية والكورية والصينية',
                    'Sumi — Japanese, Korean & Chinese Writing'
                  )}
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {L(
                    'مساحة هادئة ومتدرجة لإتقان اليابانية والكورية والصينية بقلم الآيباد مع فعاليات مجتمعية تفاعلية.',
                    'A calm, step-by-step dojo to master Japanese, Korean, and Chinese writing with Apple Pencil and live sessions.'
                  )}
                </p>
              </div>
            </div>

            {/* Legal Links */}
            <div className="md:col-span-3 flex flex-wrap items-center justify-start md:justify-center gap-5 text-xs font-medium text-ink-muted">
              <button
                type="button"
                onClick={() => setOpenDoc('privacy')}
                className="hover:text-navy transition"
              >
                {L('سياسة الخصوصية', 'Privacy Policy')}
              </button>
              <button
                type="button"
                onClick={() => setOpenDoc('terms')}
                className="hover:text-navy transition"
              >
                {L('شروط الاستخدام', 'Terms of Use')}
              </button>
            </div>

            {/* National & Initiative Logos: AI Year + Saudi Made */}
            <div className="md:col-span-4 flex flex-wrap items-center justify-start md:justify-end gap-6">
              <div className="flex flex-col items-center gap-1">
                <img
                  src="/ai-year-logo.svg"
                  alt={L('شعار عام الذكاء الاصطناعي', 'Year of AI Logo')}
                  className="h-9 w-auto object-contain"
                />
                <span className="text-[10px] font-medium text-ink-muted">
                  {L('#عام_الذكاء_الاصطناعي', '#YearOfAI')}
                </span>
              </div>
              <img
                src="/saudi-made-logo.png"
                alt={L('شعار صنع في السعودية', 'Saudi Made Logo')}
                className="h-14 w-auto object-contain"
              />
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="pt-4 border-t border-washi-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span>{L(`سُومي (Sumi) · ${new Date().getFullYear()}`, `Sumi · ${new Date().getFullYear()}`)}</span>
            <span className="inline-flex items-center gap-1.5">
              <span>{L('طُوّر بواسطة', 'Built by')}</span>
              <strong className="font-bold text-navy">
                {L('ميمونة الدغيثر', 'Maymunah Aldeghaither')}
              </strong>
              <span className="text-washi-border">·</span>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-navy hover:text-vermilion underline underline-offset-4 transition"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Privacy Policy & Terms of Use Modal */}
      {openDoc && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOpenDoc(null)}
        >
          <div
            className="bg-white border border-washi-border rounded-3xl max-w-xl w-full max-h-[82vh] overflow-y-auto p-6 sm:p-7 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-washi-border">
              <div className="flex items-center gap-2 text-navy font-bold text-lg">
                {openDoc === 'privacy' ? (
                  <>
                    <ShieldCheck className="w-5 h-5 text-vermilion" />
                    <span>{L('سياسة الخصوصية', 'Privacy Policy')}</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5 text-vermilion" />
                    <span>{L('شروط الاستخدام', 'Terms of Use')}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="p-1.5 rounded-xl bg-washi text-ink-muted hover:text-navy transition"
                aria-label={L('إغلاق', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {openDoc === 'privacy' ? (
              isEn ? (
                <div className="space-y-3 text-sm text-ink leading-relaxed">
                  <p>
                    We respect your privacy at <strong>Sumi</strong> and use your data solely to support your Japanese writing practice.
                  </p>
                  <h4 className="font-bold text-navy pt-1">1. Data We Collect</h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                    <li>Basic account details: name, email address, grammatical preference, and chosen profile seal.</li>
                    <li>Learning progress: personal-best accuracy per character, attempts, earned seals, and leaderboard or live session participation.</li>
                  </ul>
                  <h4 className="font-bold text-navy pt-1">2. Security & No Third-Party Sharing</h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                    <li>
                      Passwords are salted and hashed with <code className="font-mono text-xs bg-washi px-1.5 py-0.5 rounded">scrypt</code> and are never stored in plain text.
                    </li>
                    <li>We never sell or share your personal data with advertisers or third parties.</li>
                  </ul>
                  <h4 className="font-bold text-navy pt-1">3. Account Control</h4>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    You can update your profile or permanently delete your account and all associated data at any time directly from your Profile & Dashboard page.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-ink leading-relaxed">
                  <p>
                    نحترم خصوصيتك في منصة <strong>سُومي (Sumi)</strong> ونلتزم بحماية بياناتك الشخصية واستخدامها فقط لتحسين تجربتك التعليمية.
                  </p>
                  <h4 className="font-bold text-navy pt-1">1. البيانات التي نجمعها</h4>
                  <ul className="list-disc pr-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                    <li>بيانات الحساب الأساسية: الاسم، البريد الإلكتروني، صيغة المخاطب، ورمز البروفايل المختار.</li>
                    <li>بيانات التعلّم: أعلى درجات الإتقان لكل حرف، عدد المحاولات، الأختام المكتسبة، والمشاركات في الفعاليات ولوحة الصدارة.</li>
                  </ul>
                  <h4 className="font-bold text-navy pt-1">2. أمان البيانات وعدم مشاركتها</h4>
                  <ul className="list-disc pr-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                    <li>
                      تُحفظ كلمات المرور مشفّرة باستخدام خوارزمية تشفير آمنة (<code className="font-mono text-xs bg-washi px-1.5 py-0.5 rounded">scrypt</code>) ولا يمكن قراءتها كنص عادي.
                    </li>
                    <li>لا نبيع أو نشارك بياناتك مع أي جهات إعلانية أو أطراف ثالثة.</li>
                  </ul>
                  <h4 className="font-bold text-navy pt-1">3. التحكم في حسابك</h4>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    يمكنك تعديل بيانات ملفك الشخصي أو حذف حسابك وجميع بياناتك نهائياً في أي وقت مباشرة من صفحة الملف التعريفي ولوحتي.
                  </p>
                </div>
              )
            ) : isEn ? (
              <div className="space-y-3 text-sm text-ink leading-relaxed">
                <p>
                  By using <strong>Sumi</strong> to practice Japanese writing, you agree to these simple terms:
                </p>
                <h4 className="font-bold text-navy pt-1">1. Educational Purpose</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  Sumi is built for self-paced study and interactive practice of Hiragana and Katakana and is provided "as is" for educational use.
                </p>
                <h4 className="font-bold text-navy pt-1">2. Live Sessions Etiquette</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                  <li>Please use respectful display names and keep Q&A posts and shared drawings polite and welcoming.</li>
                  <li>Offensive or inappropriate content is not permitted in interactive sessions.</li>
                </ul>
                <h4 className="font-bold text-navy pt-1">3. Official Emblems</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  Displayed national initiative emblems (Year of AI and Saudi Made) belong to their respective official entities.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-ink leading-relaxed">
                <p>
                  باستخدامك لتطبيق <strong>سُومي (Sumi)</strong> لتعلّم الكتابة اليابانية، فإنك توافق على الالتزام بهذه الشروط البسيطة والواضحة:
                </p>
                <h4 className="font-bold text-navy pt-1">1. الغرض التعليمي</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  التطبيق مصمّم للتعلّم الذاتي والتدريب التفاعلي على كتابة الهيراغانا والكاتاكانا، ويُقدّم «كما هو» لأغراض تعليمية وتدريبية.
                </p>
                <h4 className="font-bold text-navy pt-1">2. آداب الفعاليات الجماعية</h4>
                <ul className="list-disc pr-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                  <li>يُرجى الالتزام بالاحترام واللباقة عند اختيار اسم الحساب والمشاركة في حائط الأسئلة والجلسات المباشرة.</li>
                  <li>يُمنع إرسال أي محتوى مسيء أو غير لائق داخل الجلسات التفاعلية أو الرسومات المشتركة.</li>
                </ul>
                <h4 className="font-bold text-navy pt-1">3. الشعارات الرسمية</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  تعود ملكية الشعارات الوطنية المعروضة (عام الذكاء الاصطناعي وصنع في السعودية) لجهاتها الرسمية.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-washi-border flex justify-end">
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="px-5 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-vermilion transition"
              >
                {L('حسناً، فهمت', 'Got it')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
