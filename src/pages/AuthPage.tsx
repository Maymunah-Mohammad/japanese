import React, { useState } from 'react';
import { LogIn, UserPlus, Sparkles } from 'lucide-react';
import { api, type User, type UserGender } from '../lib/api';
import { HankoBadge } from '../components/HankoBadge';
import { PROFILE_SEALS, SEAL_BY_KANJI } from '../data/sealCatalog';
import { useGender } from '../lib/gender';

interface AuthPageProps {
  onSuccess: (user: User) => void;
}

const SEAL_COLORS = [
  { hex: '#C83E37', label: 'أحمر الختم' },
  { hex: '#162447', label: 'كحلي ياباني' },
  { hex: '#141414', label: 'أسود الحبر' },
];

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess }) => {
  const { gender: globalGender, setGender: setGlobalGender, g } = useGender();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGender, setSelectedGender] = useState<UserGender>(globalGender);
  const [hankoText, setHankoText] = useState('桜');
  const [hankoColor, setHankoColor] = useState('#C83E37');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء العملية.');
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
              ? g('انضمي إلى دوجو سُومي', 'انضم إلى دوجو سُومي')
              : g('مرحباً بعودتكِ', 'مرحباً بعودتك')}
          </h1>
          <p className="text-xs text-ink-muted">
            {g(
              'احفظي تقدمك في الكتابة، شاركي في الجلسات التفاعلية، وتصدّري لوحة الخطاطين.',
              'احفظ تقدمك في الكتابة، شارك في الجلسات التفاعلية، وتصدّر لوحة الخطاطين.'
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
            <span>حساب جديد</span>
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
            <span>تسجيل الدخول</span>
          </button>
        </div>

        {error && (
          <div className="bg-vermilion-soft border border-vermilion/30 text-vermilion-dark text-xs font-semibold px-4 py-3 rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">الاسم</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={selectedGender === 'male' ? 'مثال: عمر' : 'مثال: ميمونة'}
                  className="w-full px-4 py-3 rounded-xl border border-washi-border bg-washi/35 text-sm focus:outline-none focus:border-navy"
                />
              </div>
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
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-navy mb-1">البريد الإلكتروني</label>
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
            <label className="block text-xs font-bold text-navy mb-1">كلمة المرور</label>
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
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy">
                  {g('اختاري صورة ورمز البروفايل الخاص بكِ', 'اختر صورة ورمز البروفايل الخاص بك')}
                </span>
                {SEAL_BY_KANJI.get(hankoText) && (
                  <span className="text-[11px] font-semibold text-vermilion">
                    {SEAL_BY_KANJI.get(hankoText)!.readingAr} — {SEAL_BY_KANJI.get(hankoText)!.meaningAr}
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
                          alt={`${seal.readingAr} — ${seal.meaningAr}`}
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
                        {seal.readingAr}
                      </span>
                      <span
                        className={`text-[10px] leading-tight ${
                          selected ? 'text-washi/80' : 'text-ink-muted'
                        }`}
                      >
                        {seal.meaningAr}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-ink-muted">لون إطار الختم:</span>
                {SEAL_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setHankoColor(c.hex)}
                    title={c.label}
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
              ? 'جاري المعالجة...'
              : mode === 'register'
                ? 'إنشاء الحساب والبدء'
                : 'تسجيل الدخول'}
          </button>
        </form>

        {/* Quick Demo Account Hint */}
        {mode === 'login' && (
          <div className="bg-washi/70 border border-washi-border rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs">
            <div className="text-ink-muted">
              <span className="font-bold text-navy block">تجربة سريعة بحساب جاهز:</span>
              <span>sara@sumi.app · sumi2026</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('sara@sumi.app');
                setPassword('sumi2026');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-navy text-white font-semibold hover:bg-navy-light shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>تعبئة</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
