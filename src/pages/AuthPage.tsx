import React, { useEffect, useState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';
import { api, type User, type UserGender } from '../lib/api';
import { HankoBadge } from '../components/HankoBadge';
import { PROFILE_SEALS, SEAL_BY_KANJI } from '../data/sealCatalog';
import { useGender } from '../lib/gender';
import { useLang } from '../lib/i18n';

interface AuthPageProps {
  onSuccess: (user: User) => void;
  initialError?: string | null;
}

const SEAL_COLORS = [
  { hex: '#C83E37', labelAr: 'أحمر الختم', labelEn: 'Hanko Vermilion' },
  { hex: '#162447', labelAr: 'كحلي ياباني', labelEn: 'Japanese Navy' },
  { hex: '#141414', labelAr: 'أسود الحبر', labelEn: 'Sumi Black' },
];

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, initialError }) => {
  const { gender: globalGender, setGender: setGlobalGender, g } = useGender();
  const { isEn, L } = useLang();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGender, setSelectedGender] = useState<UserGender>(globalGender);
  const [hankoText, setHankoText] = useState('桜');
  const [hankoColor, setHankoColor] = useState('#C83E37');
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState<{ linkedin: boolean; google: boolean }>({
    linkedin: true,
    google: false,
  });

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  useEffect(() => {
    api
      .getAuthProviders()
      .then((res) => setProviders(res))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await api.register({
          name,
          email,
          password,
          hankoText,
          hankoColor,
          gender: selectedGender,
        });
        setGlobalGender(res.user.gender);
        onSuccess(res.user);
      } else {
        const res = await api.login({ email, password });
        setGlobalGender(res.user.gender);
        onSuccess(res.user);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : L('حدث خطأ أثناء العملية.', 'Something went wrong.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto py-4">
      <div className="bg-white border border-washi-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <HankoBadge text={mode === 'register' ? hankoText : '墨'} color={hankoColor} size="lg" />
          </div>
          <h1 className="text-2xl font-bold text-navy">
            {mode === 'register'
              ? L(g('انضمي إلى دوجو سُومي', 'انضم إلى دوجو سُومي'), 'Join Sumi Dojo')
              : L(g('مرحباً بعودتكِ', 'مرحباً بعودتك'), 'Welcome Back')}
          </h1>
          <p className="text-xs text-ink-muted">
            {L(
              g(
                'احفظي تقدمك في الكتابة، شاركي في الجلسات التفاعلية، وتصدّري لوحة الخطاطين.',
                'احفظ تقدمك في الكتابة، شارك في الجلسات التفاعلية، وتصدّر لوحة الخطاطين.'
              ),
              'Save your writing progress, join live interactive sessions, and earn Japanese hanko seals.'
            )}
          </p>
        </div>

        {/* Switcher */}
        <div className="flex bg-washi rounded-2xl p-1 border border-washi-border">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition ${
              mode === 'register' ? 'bg-navy text-white' : 'text-ink-muted hover:text-navy'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>{L('حساب جديد', 'Create Account')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition ${
              mode === 'login' ? 'bg-navy text-white' : 'text-ink-muted hover:text-navy'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{L('تسجيل الدخول', 'Sign In')}</span>
          </button>
        </div>

        {error && (
          <div className="bg-vermilion-soft border border-vermilion/30 text-vermilion-dark text-xs font-semibold px-4 py-3 rounded-2xl">
            {error}
          </div>
        )}

        {/* Social OAuth Buttons (LinkedIn / Google) */}
        {(providers.linkedin || providers.google) && (
          <div className="space-y-3">
            <div className="flex flex-col gap-2.5">
              {providers.linkedin && (
                <a
                  href="/api/auth/linkedin"
                  className="w-full py-3 px-4 rounded-2xl border border-[#0A66C2]/25 bg-[#0A66C2] text-white font-bold text-sm hover:bg-[#08529c] transition flex items-center justify-center gap-2.5 shadow-2xs"
                >
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>{L('المتابعة عبر LinkedIn', 'Continue with LinkedIn')}</span>
                </a>
              )}
              {providers.google && (
                <a
                  href="/api/auth/google"
                  className="w-full py-3 px-4 rounded-2xl border border-washi-border bg-white text-ink font-bold text-sm hover:bg-washi transition flex items-center justify-center gap-2.5 shadow-2xs"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  </svg>
                  <span>{L('المتابعة عبر Google', 'Continue with Google')}</span>
                </a>
              )}
            </div>
            <div className="relative flex items-center py-1">
              <div className="flex-1 border-t border-washi-border" />
              <span className="px-3 text-[11px] font-medium text-ink-muted">
                {L('أو باستخدام البريد الإلكتروني', 'or continue with email')}
              </span>
              <div className="flex-1 border-t border-washi-border" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">
                  {L('الاسم', 'Name')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    isEn
                      ? 'e.g., Hana'
                      : selectedGender === 'male'
                        ? 'مثال: عمر'
                        : 'مثال: ميمونة'
                  }
                  className="w-full px-4 py-3 rounded-xl border border-washi-border bg-washi/35 text-sm focus:outline-none focus:border-navy"
                />
              </div>
              {!isEn && (
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    صيغة المخاطب في التطبيق
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'female' as const, label: 'أنثى (هي)' },
                        { id: 'male' as const, label: 'ذكر (هو)' },
                      ]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedGender(opt.id);
                          setGlobalGender(opt.id);
                        }}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                          selectedGender === opt.id
                            ? 'bg-navy text-white border-navy shadow-xs'
                            : 'bg-washi/40 text-ink border-washi-border hover:border-navy/40'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-navy mb-1">
              {L('البريد الإلكتروني', 'Email')}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 rounded-xl border border-washi-border bg-washi/35 text-sm text-left focus:outline-none focus:border-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1">
              {L('كلمة المرور', 'Password')}
            </label>
            <input
              type="password"
              required
              minLength={6}
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-washi-border bg-washi/35 text-sm text-left focus:outline-none focus:border-navy"
            />
          </div>

          {mode === 'register' && (
            <div className="bg-washi/55 border border-washi-border rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-navy">
                  {L(
                    g('اختاري صورة ورمز البروفايل الخاص بكِ', 'اختر صورة ورمز البروفايل الخاص بك'),
                    'Choose your profile seal'
                  )}
                </span>
                {SEAL_BY_KANJI.get(hankoText) && (
                  <span className="text-[11px] font-semibold text-vermilion">
                    {isEn
                      ? `${SEAL_BY_KANJI.get(hankoText)!.romaji} — ${SEAL_BY_KANJI.get(hankoText)!.meaningEn}`
                      : `${SEAL_BY_KANJI.get(hankoText)!.readingAr} — ${SEAL_BY_KANJI.get(hankoText)!.meaningAr}`}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {PROFILE_SEALS.map((seal) => {
                  const selected = hankoText === seal.kanji;
                  return (
                    <button
                      key={seal.id}
                      type="button"
                      onClick={() => setHankoText(seal.kanji)}
                      className={`p-2 rounded-2xl border text-center transition flex flex-col items-center gap-1 ${
                        selected
                          ? 'bg-navy text-white border-navy shadow-xs scale-[1.02]'
                          : 'bg-white border-washi-border text-ink hover:border-navy/40'
                      }`}
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-washi">
                        <img
                          src={seal.image}
                          alt={isEn ? `${seal.romaji} — ${seal.meaningEn}` : `${seal.readingAr} — ${seal.meaningAr}`}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className="absolute bottom-0.5 left-0.5 w-4 h-4 rounded text-[10px] font-jp-serif font-bold text-white flex items-center justify-center"
                          style={{ backgroundColor: selected ? hankoColor : '#162447' }}
                        >
                          {seal.kanji}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold leading-tight">
                        {isEn ? seal.romaji : seal.readingAr}
                      </span>
                      <span
                        className={`text-[10px] leading-tight ${
                          selected ? 'text-washi/80' : 'text-ink-muted'
                        }`}
                      >
                        {isEn ? seal.meaningEn : seal.meaningAr}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-ink-muted">
                  {L('لون إطار الختم:', 'Seal frame color:')}
                </span>
                {SEAL_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setHankoColor(c.hex)}
                    title={L(c.labelAr, c.labelEn)}
                    className={`w-6 h-6 rounded-full border-2 ${
                      hankoColor === c.hex ? 'ring-2 ring-navy ring-offset-2' : ''
                    }`}
                    style={{ backgroundColor: c.hex, borderColor: '#FFF' }}
                  />
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark disabled:opacity-50 transition"
          >
            {loading
              ? L('جاري المعالجة...', 'Please wait...')
              : mode === 'register'
                ? L('إنشاء الحساب والبدء', 'Create Account & Start')
                : L('تسجيل الدخول', 'Sign In')}
          </button>
        </form>
      </div>
    </div>
  );
};
