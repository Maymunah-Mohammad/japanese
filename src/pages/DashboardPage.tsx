import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Feather,
  Sparkles,
  Target,
  Edit3,
  Check,
  X,
  Clock,
  LogIn,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  KANA_LIST,
  HIRAGANA_COUNT,
  KATAKANA_COUNT,
  TOTAL_KANA_COUNT,
  getKanaVariantMeta,
  type KanaScript,
  type KanaVariant,
} from '../data/kanaData';
import {
  api,
  type CharacterProgressItem,
  type PracticeLogItem,
  type User,
  type UserGender,
  type UserSeal,
} from '../lib/api';
import { HankoBadge } from '../components/HankoBadge';
import { PROFILE_SEALS, SEAL_BY_KANJI } from '../data/sealCatalog';
import { useGender } from '../lib/gender';

interface DashboardPageProps {
  view?: 'home' | 'profile';
  user: User | null;
  progressMap: Map<string, CharacterProgressItem>;
  recentLogs: PracticeLogItem[];
  seals: UserSeal[];
  onPracticeChar: (char: string) => void;
  onGoToLessons: () => void;
  onGoToQuiz?: () => void;
  onGoToProfile?: () => void;
  onGoToEvents: () => void;
  onGoToAuth: () => void;
  onUserUpdated: (user: User) => void;
  onAccountDeleted?: () => void;
}

const HANKO_COLORS = [
  { hex: '#C83E37', label: 'أحمر الختم' },
  { hex: '#162447', label: 'كحلي ياباني' },
  { hex: '#141414', label: 'أسود الحبر' },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  view = 'home',
  user,
  progressMap,
  recentLogs,
  seals,
  onPracticeChar,
  onGoToLessons,
  onGoToQuiz,
  onGoToProfile,
  onGoToEvents,
  onGoToAuth,
  onUserUpdated,
  onAccountDeleted,
}) => {
  const { gender, setGender, g } = useGender();
  const [matrixScript, setMatrixScript] = useState<KanaScript>('hiragana');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editBio, setEditBio] = useState(user?.bio ?? '');
  const [editSeal, setEditSeal] = useState(user?.hankoText ?? '墨');
  const [editColor, setEditColor] = useState(user?.hankoColor ?? '#C83E37');
  const [editGender, setEditGender] = useState<UserGender>(user?.gender ?? gender);
  const [saving, setSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const scriptChars = KANA_LIST.filter((k) => k.script === matrixScript);
  const hiraganaMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hiragana' && p.mastered
  ).length;
  const katakanaMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'katakana' && p.mastered
  ).length;

  const openEditor = () => {
    if (!user) return;
    setEditName(user.name);
    setEditBio(user.bio);
    setEditSeal(user.hankoText);
    setEditColor(user.hankoColor);
    setEditGender(user.gender);
    setEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: editName,
        bio: editBio,
        hankoText: editSeal,
        hankoColor: editColor,
        gender: editGender,
      });
      setGender(res.user.gender);
      onUserUpdated(res.user);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickGenderSwitch = async (nextGender: UserGender) => {
    if (!user || nextGender === gender) return;
    setGender(nextGender);
    setEditGender(nextGender);
    try {
      const res = await api.updateProfile({
        name: user.name,
        bio: user.bio,
        hankoText: user.hankoText,
        hankoColor: user.hankoColor,
        gender: nextGender,
      });
      onUserUpdated(res.user);
    } catch {
      // keep local gender state
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmText('');
    setDeleteError(null);
    setDeleteModalOpen(true);
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmText.trim() !== 'حذف') {
      setDeleteError('يرجى كتابة كلمة «حذف» للتأكيد.');
      return;
    }
    setDeletingAccount(true);
    setDeleteError(null);
    try {
      await api.deleteAccount(deleteConfirmText.trim());
      setDeleteModalOpen(false);
      onAccountDeleted?.();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'تعذر حذف الحساب، يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  // Home Landing Page (shown on "الرئيسية", or when guest opens profile)
  if (view === 'home' || !user) {
    return (
      <div className="space-y-6">
        <div className="bg-navy text-white rounded-3xl p-7 sm:p-10 relative overflow-hidden">
          <div className="absolute -left-6 -bottom-10 font-jp-serif text-[170px] text-white/5 select-none pointer-events-none">
            墨道
          </div>
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-vermilion px-3 py-1 rounded-full">
              <Feather className="w-3.5 h-3.5" />
              <span>مُصمّم لقلم الآيباد والكتابة الهادئة</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
              {user
                ? `${g('أهلاً بكِ', 'أهلاً بك')} يا ${user.name} في `
                : `${g('أهلاً بكِ', 'أهلاً بك')} في `}
              <span className="text-washi underline decoration-vermilion underline-offset-8">سُومي</span> — تعلم الكتابة اليابانية
            </h1>
            <p className="text-sm sm:text-base text-washi/85 leading-relaxed">
              {g(
                'تعلّمي الهيراغانا والكاتاكانا بالتدرج الهادئ وبترتيب الخطوط الصحيح على ورق ياباني رقمي، مع بطاقات اختبار الذاكرة والجلسات الجماعية الحية.',
                'تعلّم الهيراغانا والكاتاكانا بالتدرج الهادئ وبترتيب الخطوط الصحيح على ورق ياباني رقمي، مع بطاقات اختبار الذاكرة والجلسات الجماعية الحية.'
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onGoToLessons}
                className="px-6 py-3 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition"
              >
                {user ? 'متابعة الدروس' : g('جرّبي الكتابة الآن', 'جرّب الكتابة الآن')}
              </button>
              {user ? (
                <>
                  {onGoToQuiz && (
                    <button
                      type="button"
                      onClick={onGoToQuiz}
                      className="px-6 py-3 rounded-2xl bg-white text-navy font-bold text-sm hover:bg-washi transition"
                    >
                      اختبر نفسك
                    </button>
                  )}
                  {onGoToProfile && (
                    <button
                      type="button"
                      onClick={onGoToProfile}
                      className="px-5 py-3 rounded-2xl bg-white/10 border border-white/20 text-white font-bold text-sm hover:bg-white/20 transition"
                    >
                      ملفي ولوحتي
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={onGoToAuth}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-navy font-bold text-sm hover:bg-washi transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>إنشاء حساب وحفظ تقدمك</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              kanji: '筆',
              title: 'قلم آيباد حقيقي',
              desc: 'حساسية ضغط، فرشاة سُومي، منع لمس راحة اليد، وتقييم فوري لاتجاه وترتيب كل خط.',
            },
            {
              kanji: '会',
              title: 'فعاليات جماعية مباشرة',
              desc: 'جلسات مباشرة برمز PIN تجمع بين كتابة الحروف والتصويت والأسئلة الحية.',
            },
            {
              kanji: '和',
              title: 'تدرّج هادئ بلا توتر',
              desc: 'لا قلوب ولا عقاب — فقط خريطة إتقان واضحة وأختام يابانية حمراء توثّق تقدمك.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-3"
            >
              <HankoBadge text={item.kanji} color="#C83E37" size="md" />
              <h3 className="font-bold text-navy text-lg">{item.title}</h3>
              <p className="text-xs text-ink-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const nextRankPct = user.nextRankPoints
    ? Math.min(100, Math.round((user.totalPoints / user.nextRankPoints) * 100))
    : 100;

  return (
    <div className="space-y-6">
      {/* Profile Hero Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-4 -bottom-8 font-jp-serif text-[150px] text-white/5 select-none pointer-events-none">
          {user.rankJp}
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="bg-washi p-2 rounded-2xl shadow-sm flex flex-col items-center gap-1">
              <HankoBadge text={user.hankoText} color={user.hankoColor} size="lg" />
              {SEAL_BY_KANJI.get(user.hankoText) && (
                <div className="text-[10px] font-bold text-navy leading-tight text-center">
                  {SEAL_BY_KANJI.get(user.hankoText)!.readingAr} ·{' '}
                  <span className="text-vermilion">
                    {SEAL_BY_KANJI.get(user.hankoText)!.meaningAr}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold">{user.name}</h1>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-vermilion text-white">
                  {user.rankTitle} · {user.rankJp}
                </span>
              </div>
              <p className="text-sm text-washi/80 max-w-lg">{user.bio}</p>
              {user.nextRankPoints && (
                <div className="pt-2 max-w-sm space-y-1">
                  <div className="flex justify-between text-[11px] text-washi/75">
                    <span>التقدم نحو الدرجة التالية</span>
                    <span>
                      {user.totalPoints} / {user.nextRankPoints} نقطة
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-vermilion transition-all"
                      style={{ width: `${nextRankPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
            {/* Quick One-Tap Gender Switcher (هي / هو) */}
            <div
              className="inline-flex items-center bg-navy-dark/75 border border-white/15 rounded-xl p-1 text-xs font-bold"
              title="تبديل صيغة المخاطب"
            >
              {(
                [
                  { id: 'female' as const, label: 'هي' },
                  { id: 'male' as const, label: 'هو' },
                ]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuickGenderSwitch(opt.id)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    gender === opt.id
                      ? 'bg-washi text-navy shadow-2xs'
                      : 'text-washi/75 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold hover:bg-white/20 transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>تعديل الملف والختم</span>
            </button>
            <button
              type="button"
              onClick={onGoToLessons}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-bold hover:bg-vermilion-dark transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>متابعة الكتابة</span>
            </button>
          </div>
        </div>

        {/* Inline Profile & Hanko Editor */}
        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="relative z-10 mt-6 bg-white text-ink rounded-2xl p-5 space-y-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy text-sm">تخصيص الملف الشخصي وختم الهانكو</h3>
              <button type="button" onClick={() => setEditing(false)} className="text-ink-muted">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">الاسم</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-washi-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">النبذة التعريفية</label>
                <input
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-washi-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">صيغة المخاطب</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'female' as const, label: 'أنثى (هي)' },
                      { id: 'male' as const, label: 'ذكر (هو)' },
                    ]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEditGender(opt.id)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                        editGender === opt.id
                          ? 'bg-navy text-white border-navy'
                          : 'bg-washi/60 text-ink border-washi-border hover:bg-washi-deep'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy">صورة ورمز البروفايل</span>
                {SEAL_BY_KANJI.get(editSeal) && (
                  <span className="text-xs font-bold text-vermilion">
                    {SEAL_BY_KANJI.get(editSeal)!.kanji} · {SEAL_BY_KANJI.get(editSeal)!.readingAr} ({SEAL_BY_KANJI.get(editSeal)!.meaningAr})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {PROFILE_SEALS.map((seal) => {
                  const selected = editSeal === seal.kanji;
                  return (
                    <button
                      key={seal.id}
                      type="button"
                      onClick={() => setEditSeal(seal.kanji)}
                      className={`p-2 rounded-2xl border text-center transition flex flex-col items-center gap-1 ${
                        selected
                          ? 'bg-navy text-white border-navy shadow-xs'
                          : 'bg-washi/60 border-washi-border text-ink hover:bg-washi-deep'
                      }`}
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white">
                        <img
                          src={seal.image}
                          alt={`${seal.readingAr} — ${seal.meaningAr}`}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className="absolute bottom-0.5 left-0.5 w-4 h-4 rounded text-[10px] font-jp-serif font-bold text-white flex items-center justify-center"
                          style={{ backgroundColor: selected ? editColor : '#162447' }}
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
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-navy">لون إطار الختم:</span>
                  {HANKO_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setEditColor(c.hex)}
                      className={`w-7 h-7 rounded-full border-2 ${
                        editColor === c.hex ? 'ring-2 ring-navy ring-offset-2' : ''
                      }`}
                      style={{ backgroundColor: c.hex, borderColor: '#FFF' }}
                      title={c.label}
                    />
                  ))}
                </div>
                <HankoBadge text={editSeal} color={editColor} size="md" />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={openDeleteModal}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-vermilion hover:bg-vermilion-soft transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف الحساب</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-vermilion transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'نقاط الإتقان',
            value: user.totalPoints.toLocaleString('en-US'),
            sub: `+${user.weeklyPoints} هذا الأسبوع`,
            icon: Sparkles,
            accent: 'text-vermilion',
          },
          {
            label: 'الحروف المتقنة',
            value: `${user.masteredCount} / ${TOTAL_KANA_COUNT}`,
            sub: `${hiraganaMastered} هيراغانا · ${katakanaMastered} كاتاكانا`,
            icon: Target,
            accent: 'text-navy',
          },
          {
            label: 'متوسط دقة الخط',
            value: `${user.avgAccuracy || 0}%`,
            sub: 'بناءً على ترتيب واتجاه الخطوط',
            icon: Feather,
            accent: 'text-vermilion',
          },
          {
            label: 'إجمالي الخطوط المرسومة',
            value: user.totalStrokes.toLocaleString('en-US'),
            sub: 'كل خط يرسّخ الذاكرة العضلية',
            icon: Award,
            accent: 'text-navy',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between text-xs text-ink-muted font-medium">
                <span>{stat.label}</span>
                <Icon className={`w-4 h-4 ${stat.accent}`} />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-ink">{stat.value}</div>
              <div className="text-[11px] text-ink-muted">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Interactive Mastery Matrix + Seals & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mastery Grid */}
        <div className="lg:col-span-8 bg-white border border-washi-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-navy">خريطة إتقان الحروف</h2>
              <p className="text-xs text-ink-muted">
                {g(
                  'اضغطي على أي حرف للانتقال مباشرة إلى صفحة كتابته بالقلم.',
                  'اضغط على أي حرف للانتقال مباشرة إلى صفحة كتابته بالقلم.'
                )}
              </p>
            </div>
            <div className="flex bg-washi rounded-xl p-1 border border-washi-border">
              <button
                type="button"
                onClick={() => setMatrixScript('hiragana')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  matrixScript === 'hiragana' ? 'bg-navy text-white' : 'text-ink-muted'
                }`}
              >
                هيراغانا ({hiraganaMastered}/{HIRAGANA_COUNT})
              </button>
              <button
                type="button"
                onClick={() => setMatrixScript('katakana')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  matrixScript === 'katakana' ? 'bg-navy text-white' : 'text-ink-muted'
                }`}
              >
                كاتاكانا ({katakanaMastered}/{KATAKANA_COUNT})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {(['basic', 'dakuten', 'handakuten'] as KanaVariant[]).map((variantKey) => {
              const variantChars = scriptChars.filter((k) => k.variant === variantKey);
              if (variantChars.length === 0) return null;
              const vMeta = getKanaVariantMeta(variantKey);
              return (
                <div key={variantKey} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${vMeta.pillClass}`}
                    >
                      {vMeta.fullLabel}
                    </span>
                    <span className="text-[11px] text-ink-muted">({variantChars.length})</span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                    {variantChars.map((k) => {
                      const p = progressMap.get(k.char);
                      const mastered = Boolean(p?.mastered);
                      const started = Boolean(p && p.attempts > 0);
                      return (
                        <button
                          key={k.char}
                          type="button"
                          onClick={() => onPracticeChar(k.char)}
                          className={`py-2.5 rounded-2xl border text-center transition hover:scale-105 ${
                            mastered
                              ? 'bg-navy text-white border-navy shadow-2xs'
                              : started
                                ? 'bg-vermilion-soft text-vermilion-dark border-vermilion/35'
                                : 'bg-washi/60 text-ink border-washi-border hover:bg-washi-deep'
                          }`}
                          title={`${k.char} (${k.arabic}) — ${vMeta.fullLabel} — إتقان ${p?.mastery ?? 0}%`}
                        >
                          <div className="font-jp-hand text-xl leading-none">{k.char}</div>
                          <div
                            className={`text-[10px] mt-1 ${mastered ? 'text-washi/80' : 'text-ink-muted'}`}
                          >
                            {k.arabic}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-navy" /> متقن (85%+)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-vermilion-soft border border-vermilion/40" /> قيد التمرين
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-washi border border-washi-border" /> لم يبدأ بعد
            </span>
          </div>
        </div>

        {/* Earned Hanko Seals + Recent Logs */}
        <div className="lg:col-span-4 space-y-5">
          {/* Seals Collection */}
          <div className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy text-base">أختام الهانكو المكتسبة</h3>
              <span className="text-xs font-bold text-vermilion">{seals.length} ختم</span>
            </div>
            {seals.length === 0 ? (
              <p className="text-xs text-ink-muted">
                {g('تدرّبي على أول حرف للحصول على ختمك الأول!', 'تدرّب على أول حرف للحصول على ختمك الأول!')}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {seals.map((s) => (
                  <div
                    key={s.sealKey}
                    className="flex items-center gap-2.5 bg-washi/55 border border-washi-border rounded-2xl p-2.5"
                  >
                    <HankoBadge text={s.kanji} color={s.color} size="sm" />
                    <span className="text-xs font-semibold text-ink leading-tight">{s.title}</span>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={onGoToEvents}
              className="w-full py-2 rounded-xl bg-washi text-navy text-xs font-bold border border-washi-border hover:bg-washi-deep transition"
            >
              {g('شاركي في الفعاليات لكسب أختام جديدة', 'شارك في الفعاليات لكسب أختام جديدة')}
            </button>
          </div>

          {/* Recent Practice History */}
          <div className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-navy text-base flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-vermilion" />
              <span>آخر التمارين</span>
            </h3>
            {recentLogs.length === 0 ? (
              <p className="text-xs text-ink-muted py-3 text-center">
                {g(
                  'لم تسجّلي تمارين بعد — ابدئي من قسم الدروس!',
                  'لم تسجّل تمارين بعد — ابدأ من قسم الدروس!'
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {recentLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-washi/50 border border-washi-border text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-jp-hand text-xl text-navy w-7 text-center">
                        {log.charId}
                      </span>
                      <div>
                        <div className="font-semibold text-ink">
                          {log.mode === 'memory'
                            ? 'اختبار ذاكرة'
                            : log.mode === 'free'
                              ? 'خط حر'
                              : 'تتبع موجه'}
                        </div>
                        <div className="text-[11px] text-ink-muted">دقة {log.accuracy}%</div>
                      </div>
                    </div>
                    <span className="font-bold text-vermilion">+{log.pointsEarned}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Account Management / Delete Account Card */}
      <div className="bg-white border border-vermilion/25 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-navy text-base flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-vermilion" />
            <span>حذف الحساب</span>
          </h3>
          <p className="text-xs text-ink-muted leading-relaxed max-w-xl">
            {g(
              'يمكنكِ حذف حسابكِ نهائياً في أي وقت. سيؤدي هذا الإجراء إلى مسح جميع بياناتكِ، تقدمكِ في الحروف، وسجل تمارينكِ وأختامكِ بشكل دائم ولا يمكن التراجع عنه.',
              'يمكنك حذف حسابك نهائياً في أي وقت. سيؤدي هذا الإجراء إلى مسح جميع بياناتك، تقدمك في الحروف، وسجل تمارينك وأختامك بشكل دائم ولا يمكن التراجع عنه.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={openDeleteModal}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-vermilion/40 bg-vermilion-soft/70 text-vermilion-dark text-xs font-bold hover:bg-vermilion hover:text-white transition shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>حذف الحساب نهائياً</span>
        </button>
      </div>

      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deletingAccount && setDeleteModalOpen(false)}
        >
          <form
            onSubmit={handleDeleteAccount}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-washi-border rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-vermilion-soft text-vermilion flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-navy text-base">تأكيد حذف الحساب</h3>
                  <p className="text-[11px] text-ink-muted">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                className="p-1.5 rounded-xl bg-washi text-ink-muted hover:text-navy transition"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-vermilion-soft/50 border border-vermilion/25 rounded-2xl p-3.5 space-y-1.5 text-xs text-ink leading-relaxed">
              <p className="font-bold text-vermilion-dark">
                {g(
                  'هل أنتِ متأكدة من حذف حسابكِ نهائياً؟',
                  'هل أنت متأكد من حذف حسابك نهائياً؟'
                )}
              </p>
              <ul className="list-disc pr-4 space-y-0.5 text-ink-muted">
                <li>سيتم حذف ملفك الشخصي وختم الهانكو والبريد الإلكتروني.</li>
                <li>سيتم مسح جميع نقاطك، تقدمك في الهيراغانا والكاتاكانا، والأختام المكتسبة.</li>
                <li>لا يمكن استرجاع الحساب أو البيانات بعد الحذف.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-navy">
                {g(
                  'للمتابعة، اكتبي كلمة',
                  'للمتابعة، اكتب كلمة'
                )}{' '}
                <span className="font-bold text-vermilion">حذف</span> في الحقل أدناه:
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => {
                  setDeleteConfirmText(e.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                placeholder="حذف"
                autoFocus
                disabled={deletingAccount}
                className="w-full px-3.5 py-2.5 rounded-xl border border-washi-border text-sm focus:outline-none focus:border-vermilion"
              />
            </div>

            {deleteError && (
              <div className="text-xs font-semibold text-vermilion bg-vermilion-soft/70 border border-vermilion/30 rounded-xl px-3 py-2">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-washi text-navy text-xs font-bold border border-washi-border hover:bg-washi-deep transition"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={deletingAccount || deleteConfirmText.trim() !== 'حذف'}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-bold hover:bg-vermilion-dark transition disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deletingAccount ? 'جاري حذف الحساب...' : 'تأكيد الحذف نهائياً'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
