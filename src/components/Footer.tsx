import React, { useState } from 'react';
import { ShieldCheck, FileText, ExternalLink, X, Briefcase } from 'lucide-react';

type LegalDoc = 'privacy' | 'terms' | null;

const PORTFOLIO_URL = 'https://maymunah-aldeghaither-portfolio.up.railway.app/';

export const Footer: React.FC = () => {
  const [openDoc, setOpenDoc] = useState<LegalDoc>(null);

  return (
    <>
      <footer className="mt-12 bg-white border-t border-washi-border pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Brand Column */}
            <div className="md:col-span-4 flex items-center gap-3.5">
              <img
                src="/logo.png"
                alt="شعار سُومي"
                className="w-16 h-16 object-contain shrink-0"
              />
              <div className="space-y-1">
                <div className="font-bold text-navy text-base leading-tight">
                  سُومي — تعلم الكتابة اليابانية
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  مساحة هادئة ومتدرجة لإتقان الهيراغانا والكاتاكانا بقلم الآيباد مع فعاليات مجتمعية تفاعلية.
                </p>
              </div>
            </div>

            {/* Links & Portfolio Contact */}
            <div className="md:col-span-4 flex flex-col items-start md:items-center gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenDoc('privacy')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-washi/70 border border-washi-border text-xs font-semibold text-navy hover:bg-washi-deep transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-vermilion" />
                  <span>سياسة الخصوصية</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpenDoc('terms')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-washi/70 border border-washi-border text-xs font-semibold text-navy hover:bg-washi-deep transition"
                >
                  <FileText className="w-3.5 h-3.5 text-vermilion" />
                  <span>شروط الاستخدام</span>
                </button>
              </div>
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-vermilion transition shadow-2xs"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>تواصل معي · ملف أعمالي</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>

            {/* National & Initiative Badges: AI Year + Saudi Made */}
            <div className="md:col-span-4 flex flex-wrap items-center justify-start md:justify-end gap-3">
              <div className="flex flex-col items-center gap-1 bg-washi/60 border border-washi-border rounded-2xl px-3.5 py-2.5">
                <img
                  src="/ai-year-logo.svg"
                  alt="شعار عام الذكاء الاصطناعي"
                  className="h-9 w-auto object-contain"
                />
                <span className="text-[10px] font-bold text-navy tracking-tight">
                  #عام_الذكاء_الاصطناعي
                </span>
              </div>
              <div className="flex items-center justify-center bg-white border border-washi-border rounded-2xl px-3.5 py-2.5 h-[66px]">
                <img
                  src="/saudi-made-logo.png"
                  alt="شعار صنع في السعودية"
                  className="h-9 w-auto object-contain"
                />
              </div>
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="pt-4 border-t border-washi-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span>© {new Date().getFullYear()} سُومي (Sumi). جميع الحقوق محفوظة.</span>
            <span>
              طُوّر بشغف بواسطة{' '}
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-navy hover:text-vermilion underline underline-offset-4 transition"
              >
                ميمونة الدغيثر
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
                    <span>سياسة الخصوصية</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5 text-vermilion" />
                    <span>شروط الاستخدام</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="p-1.5 rounded-xl bg-washi text-ink-muted hover:text-navy transition"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {openDoc === 'privacy' ? (
              <div className="space-y-3 text-sm text-ink leading-relaxed">
                <p>
                  نحترم خصوصيتك في منصة <strong>سُومي (Sumi)</strong> ونلتزم بحماية بياناتك الشخصية واستخدامها فقط لتحسين تجربتك التعليمية.
                </p>
                <h4 className="font-bold text-navy pt-1">١. البيانات التي نجمعها</h4>
                <ul className="list-disc pr-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                  <li>بيانات الحساب الأساسية: الاسم، البريد الإلكتروني، صيغة المخاطب، ورمز البروفايل المختار.</li>
                  <li>بيانات التعلّم: أعلى درجات الإتقان لكل حرف، عدد المحاولات، الأختام المكتسبة، والمشاركات في الفعاليات ولوحة الصدارة.</li>
                </ul>
                <h4 className="font-bold text-navy pt-1">٢. أمان البيانات وعدم مشاركتها</h4>
                <ul className="list-disc pr-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                  <li>
                    تُحفظ كلمات المرور مشفّرة باستخدام خوارزمية تشفير آمنة (<code className="font-mono text-xs bg-washi px-1.5 py-0.5 rounded">scrypt</code>) ولا يمكن قراءتها كنص عادي.
                  </li>
                  <li>لا نبيع أو نشارك بياناتك مع أي جهات إعلانية أو أطراف ثالثة.</li>
                </ul>
                <h4 className="font-bold text-navy pt-1">٣. التحكم في حسابك</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  يمكنك تعديل بيانات ملفك الشخصي في أي وقت من لوحة التحكم، أو التواصل معنا عبر{' '}
                  <a
                    href={PORTFOLIO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-vermilion font-bold underline"
                  >
                    ملف الأعمال
                  </a>{' '}
                  لأي استفسار يتعلق بالخصوصية أو حذف البيانات.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-ink leading-relaxed">
                <p>
                  باستخدامك لتطبيق <strong>سُومي (Sumi)</strong> لتعلّم الكتابة اليابانية، فإنك توافق على الالتزام بهذه الشروط البسيطة والواضحة:
                </p>
                <h4 className="font-bold text-navy pt-1">١. الغرض التعليمي</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  التطبيق مصمّم للتعلّم الذاتي والتدريب التفاعلي على كتابة الهيراغانا والكاتاكانا، ويُقدّم «كما هو» لأغراض تعليمية وتدريبية.
                </p>
                <h4 className="font-bold text-navy pt-1">٢. آداب الفعاليات الجماعية</h4>
                <ul className="list-disc pr-5 space-y-1 text-xs sm:text-sm text-ink-muted">
                  <li>يُرجى الالتزام بالاحترام واللباقة عند اختيار اسم الحساب والمشاركة في حائط الأسئلة والجلسات المباشرة.</li>
                  <li>يُمنع إرسال أي محتوى مسيء أو غير لائق داخل الجلسات التفاعلية أو الرسومات المشتركة.</li>
                </ul>
                <h4 className="font-bold text-navy pt-1">٣. الملكية الفكرية</h4>
                <p className="text-xs sm:text-sm text-ink-muted">
                  جميع تصاميم الواجهة والرسومات التوضيحية المخصّصة لرموز البروفايل والشعارات الخاصة بتطبيق سُومي محمية، وتعود ملكية الشعارات الوطنية (عام الذكاء الاصطناعي وصنع في السعودية) لجهاتها الرسمية.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-washi-border flex justify-end">
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="px-5 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-vermilion transition"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
