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
  Mail,
  Send,
} from 'lucide-react';
import {
  HIRAGANA_COUNT,
  KATAKANA_COUNT,
  getKanaVariantMeta,
  getScriptLanguage,
  type KanaScript,
  type KanaVariant,
  type LearningLang,
} from '../data/kanaData';
import {
  ALL_CHARACTERS,
  KOREAN_CONSONANTS_COUNT,
  KOREAN_VOWELS_COUNT,
  HANZI_COUNT,
} from '../data/curriculumRegistry';
import {
  api,
  type CharacterProgressItem,
  type PracticeLogItem,
  type User,
  type UserGender,
  type UserSeal,
} from '../lib/api';
import { HankoBadge } from '../components/HankoBadge';
import { LearningLangBar } from '../components/LearningLangBar';
import { BotanicalDecor } from '../components/BotanicalDecor';
import { PROFILE_SEALS, SEAL_BY_KANJI } from '../data/sealCatalog';
import { useGender } from '../lib/gender';
import {
  useLang,
  localizeRankTitle,
  localizeSealTitle,
  localizeBio,
  HANZI_ENGLISH_MEANINGS,
} from '../lib/i18n';
import { useLearningLang } from '../lib/learningLang';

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
  { hex: '#C83E37', labelAr: 'أحمر الختم', labelEn: 'Hanko Vermilion' },
  { hex: '#162447', labelAr: 'كحلي ياباني', labelEn: 'Japanese Navy' },
  { hex: '#141414', labelAr: 'أسود الحبر', labelEn: 'Sumi Black' },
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
  const { lang, isEn, L } = useLang();
  const { learningLang, setLearningLang } = useLearningLang();
  const [matrixScript, setMatrixScript] = useState<KanaScript>(() =>
    learningLang === 'ko' ? 'hangul_consonants' : learningLang === 'zh' ? 'hanzi' : 'hiragana'
  );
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
  const [savingReminder, setSavingReminder] = useState(false);
  const [sendingTestMail, setSendingTestMail] = useState(false);
  const [reminderNotice, setReminderNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const deleteKeyword = isEn ? 'DELETE' : 'حذف';

  const handleMatrixLangChange = (nextCourse: LearningLang) => {
    setLearningLang(nextCourse);
    setMatrixScript(
      nextCourse === 'ko' ? 'hangul_consonants' : nextCourse === 'zh' ? 'hanzi' : 'hiragana'
    );
  };

  const scriptChars = ALL_CHARACTERS.filter((k) => k.script === matrixScript);
  const hiraganaMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hiragana' && p.mastered
  ).length;
  const katakanaMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'katakana' && p.mastered
  ).length;
  const koConsMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hangul_consonants' && p.mastered
  ).length;
  const koVowelsMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hangul_vowels' && p.mastered
  ).length;
  const hanziMastered = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hanzi' && p.mastered
  ).length;

  const masteredByLang: Record<LearningLang, number> = {
    ja: hiraganaMastered + katakanaMastered,
    ko: koConsMastered + koVowelsMastered,
    zh: hanziMastered,
  };
  const totalAllChars = ALL_CHARACTERS.length;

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

  const isDeleteConfirmed =
    deleteConfirmText.trim() === 'حذف' || deleteConfirmText.trim().toUpperCase() === 'DELETE';

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDeleteConfirmed) {
      setDeleteError(
        L('يرجى كتابة كلمة «حذف» للتأكيد.', 'Please type "DELETE" to confirm.')
      );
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
        err instanceof Error
          ? err.message
          : L('تعذر حذف الحساب، يرجى المحاولة مرة أخرى.', 'Could not delete account. Please try again.')
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleToggleWeeklyReminder = async () => {
    if (!user || savingReminder) return;
    const nextOptIn = !(user.weeklyReminderOptIn ?? true);
    setSavingReminder(true);
    setReminderNotice(null);
    try {
      const res = await api.updateProfile({ weeklyReminderOptIn: nextOptIn });
      onUserUpdated(res.user);
      setReminderNotice({
        type: 'success',
        text: nextOptIn
          ? L(
              'تم تفعيل التذكير الأسبوعي بالبريد الإلكتروني.',
              'Weekly practice reminder emails are now enabled.'
            )
          : L(
              'تم إيقاف التذكير الأسبوعي بالبريد الإلكتروني.',
              'Weekly practice reminder emails are now paused.'
            ),
      });
    } catch (err) {
      setReminderNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : L('تعذر حفظ التفضيل، يرجى المحاولة مرة أخرى.', 'Could not save preference.'),
      });
    } finally {
      setSavingReminder(false);
    }
  };

  const handleSendTestReminder = async () => {
    if (!user || sendingTestMail) return;
    setSendingTestMail(true);
    setReminderNotice(null);
    try {
      await api.sendTestReminderEmail();
      setReminderNotice({
        type: 'success',
        text: L(
          `تم إرسال رسالة تذكير تجريبية إلى ${user.email}. تحققي من صندوق الوارد.`,
          `A test reminder email was sent to ${user.email}. Check your inbox!`
        ),
      });
    } catch (err) {
      setReminderNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : L('تعذر إرسال الرسالة التجريبية.', 'Could not send test email.'),
      });
    } finally {
      setSendingTestMail(false);
    }
  };

  // Home Landing Page (shown on "الرئيسية" / "Home", or when guest opens profile)
  if (view === 'home' || !user) {
    return (
      <div className="space-y-6">
        <LearningLangBar
          value={learningLang}
          onChange={handleMatrixLangChange}
          masteredCounts={user ? masteredByLang : undefined}
        />

        <div className="bg-navy text-white rounded-3xl p-7 sm:p-10 relative overflow-hidden">
          <div className="absolute -left-6 -bottom-10 font-jp-serif text-[170px] text-white/5 select-none pointer-events-none">
            {learningLang === 'ko' ? '무궁' : learningLang === 'zh' ? '梅墨' : '墨道'}
          </div>
          <BotanicalDecor lang={learningLang} placement="hero" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-vermilion px-3 py-1 rounded-full">
              <Feather className="w-3.5 h-3.5" />
              <span>
                {L('مُصمّم لقلم الآيباد والكتابة الهادئة', 'Crafted for Apple Pencil & Calm Calligraphy')}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
              {isEn ? (
                <>
                  {user ? `Welcome back, ${user.name}, to ` : 'Welcome to '}
                  <span className="text-washi underline decoration-vermilion underline-offset-8">
                    Sumi
                  </span>{' '}
                  — East Asian Writing Dojo
                </>
              ) : (
                <>
                  {user
                    ? `${g('أهلاً بكِ', 'أهلاً بك')} يا ${user.name} في `
                    : `${g('أهلاً بكِ', 'أهلاً بك')} في `}
                  <span className="text-washi underline decoration-vermilion underline-offset-8">
                    سُومي
                  </span>{' '}
                  — تعلم الكتابة اليابانية والكورية والصينية
                </>
              )}
            </h1>
            <p className="text-sm sm:text-base text-washi/85 leading-relaxed">
              {L(
                g(
                  'تعلّمي اليابانية (الهيراغانا والكاتاكانا)، الكورية (الهانغل)، والصينية (رموز HSK 1) بالتدرج الهادئ وبترتيب الخطوط الصحيح بقلم الآيباد.',
                  'تعلّم اليابانية (الهيراغانا والكاتاكانا)، الكورية (الهانغل)، والصينية (رموز HSK 1) بالتدرج الهادئ وبترتيب الخطوط الصحيح بقلم الآيباد.'
                ),
                'Master Japanese (Hiragana & Katakana), Korean (Hangul), and Chinese (HSK 1 Hanzi) calmly with textbook stroke order on digital washi paper.'
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onGoToLessons}
                className="px-6 py-3 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition"
              >
                {user
                  ? L('متابعة الدروس', 'Continue Lessons')
                  : L(g('جرّبي الكتابة الآن', 'جرّب الكتابة الآن'), 'Try Writing Now')}
              </button>
              {user ? (
                <>
                  {onGoToQuiz && (
                    <button
                      type="button"
                      onClick={onGoToQuiz}
                      className="px-6 py-3 rounded-2xl bg-white text-navy font-bold text-sm hover:bg-washi transition"
                    >
                      {L('اختبر نفسك', 'Self-Test')}
                    </button>
                  )}
                  {onGoToProfile && (
                    <button
                      type="button"
                      onClick={onGoToProfile}
                      className="px-5 py-3 rounded-2xl bg-navy-dark/85 backdrop-blur-sm border border-white/30 text-white font-bold text-sm shadow-sm hover:bg-navy-dark transition"
                    >
                      {L('ملفي ولوحتي', 'Profile & Dashboard')}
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
                  <span>{L('إنشاء حساب وحفظ تقدمك', 'Create Account & Save Progress')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              kanji: '筆',
              title: L('قلم آيباد حقيقي', 'True Apple Pencil Feel'),
              desc: L(
                'حساسية ضغط، فرشاة سُومي، منع لمس راحة اليد، وتقييم فوري لاتجاه وترتيب كل خط.',
                'Pressure-sensitive sumi brush, palm rejection toggle, and real-time stroke order & direction feedback.'
              ),
            },
            {
              kanji: '会',
              title: L('فعاليات جماعية مباشرة', 'Live Interactive Events'),
              desc: L(
                'جلسات مباشرة برمز PIN تجمع بين كتابة الحروف والتصويت والأسئلة الحية.',
                'Join live PIN rooms combining real-time kana writing challenges, live polls, and Q&A walls.'
              ),
            },
            {
              kanji: '和',
              title: L('تدرّج هادئ بلا توتر', 'Calm, Stress-Free Mastery'),
              desc: L(
                'لا قلوب ولا عقاب — فقط خريطة إتقان واضحة وأختام يابانية حمراء توثّق تقدمك.',
                'No hearts or penalties — just a clear mastery map and vermilion Japanese hanko seals.'
              ),
            },
          ].map((item) => (
            <div
              key={item.kanji}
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
        <BotanicalDecor lang={learningLang} placement="hero" />
        <div className="absolute -left-4 -bottom-8 font-jp-serif text-[150px] text-white/5 select-none pointer-events-none">
          {user.rankJp}
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="bg-washi p-2 rounded-2xl shadow-sm flex flex-col items-center gap-1">
              <HankoBadge text={user.hankoText} color={user.hankoColor} size="lg" />
              {SEAL_BY_KANJI.get(user.hankoText) && (
                <div className="text-[10px] font-bold text-navy leading-tight text-center">
                  {isEn
                    ? SEAL_BY_KANJI.get(user.hankoText)!.romaji
                    : SEAL_BY_KANJI.get(user.hankoText)!.readingAr}{' '}
                  ·{' '}
                  <span className="text-vermilion">
                    {isEn
                      ? SEAL_BY_KANJI.get(user.hankoText)!.meaningEn
                      : SEAL_BY_KANJI.get(user.hankoText)!.meaningAr}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold">{user.name}</h1>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-vermilion text-white">
                  {localizeRankTitle(user.rankTitle, lang)} · {user.rankJp}
                </span>
              </div>
              <p className="text-sm text-washi/80 max-w-lg">{localizeBio(user.bio, lang)}</p>
              {user.nextRankPoints && (
                <div className="pt-2 max-w-sm space-y-1">
                  <div className="flex justify-between text-[11px] text-washi/75">
                    <span>{L('التقدم نحو الدرجة التالية', 'Progress to Next Rank')}</span>
                    <span>
                      {user.totalPoints} / {user.nextRankPoints} {L('نقطة', 'pts')}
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
            {/* Quick One-Tap Gender Switcher (هي / هو) — Arabic grammatical mode */}
            {!isEn && (
              <div
                className="inline-flex items-center bg-navy-dark/90 backdrop-blur-sm border border-white/25 shadow-sm rounded-xl p-1 text-xs font-bold"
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
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-navy border border-white/80 text-xs font-bold shadow-sm hover:bg-washi transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{L('تعديل الملف والختم', 'Edit Profile & Seal')}</span>
            </button>
            <button
              type="button"
              onClick={onGoToLessons}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-bold shadow-sm hover:bg-vermilion-dark transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{L('متابعة الكتابة', 'Continue Writing')}</span>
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
              <h3 className="font-bold text-navy text-sm">
                {L('تخصيص الملف الشخصي وختم الهانكو', 'Customize Profile & Hanko Seal')}
              </h3>
              <button type="button" onClick={() => setEditing(false)} className="text-ink-muted">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={`grid grid-cols-1 ${isEn ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-3`}>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  {L('الاسم', 'Name')}
                </label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-washi-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  {L('النبذة التعريفية', 'Short Bio')}
                </label>
                <input
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-washi-border text-sm"
                />
              </div>
              {!isEn && (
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
              )}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy">
                  {L('صورة ورمز البروفايل', 'Profile Seal Artwork')}
                </span>
                {SEAL_BY_KANJI.get(editSeal) && (
                  <span className="text-xs font-bold text-vermilion">
                    {SEAL_BY_KANJI.get(editSeal)!.kanji} ·{' '}
                    {isEn
                      ? `${SEAL_BY_KANJI.get(editSeal)!.romaji} (${SEAL_BY_KANJI.get(editSeal)!.meaningEn})`
                      : `${SEAL_BY_KANJI.get(editSeal)!.readingAr} (${SEAL_BY_KANJI.get(editSeal)!.meaningAr})`}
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
                          alt={isEn ? `${seal.romaji} — ${seal.meaningEn}` : `${seal.readingAr} — ${seal.meaningAr}`}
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
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-navy">
                    {L('لون إطار الختم:', 'Seal frame color:')}
                  </span>
                  {HANKO_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setEditColor(c.hex)}
                      className={`w-7 h-7 rounded-full border-2 ${
                        editColor === c.hex ? 'ring-2 ring-navy ring-offset-2' : ''
                      }`}
                      style={{ backgroundColor: c.hex, borderColor: '#FFF' }}
                      title={L(c.labelAr, c.labelEn)}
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
                <span>{L('حذف الحساب', 'Delete Account')}</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-vermilion transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? L('جاري الحفظ...', 'Saving...') : L('حفظ التغييرات', 'Save Changes')}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: L('نقاط الإتقان', 'Mastery Points'),
            value: user.totalPoints.toLocaleString('en-US'),
            sub: L(`+${user.weeklyPoints} هذا الأسبوع`, `+${user.weeklyPoints} this week`),
            icon: Sparkles,
            accent: 'text-vermilion',
          },
          {
            label: L('الحروف المتقنة', 'Mastered Characters'),
            value: `${user.masteredCount} / ${totalAllChars}`,
            sub: L(
              `${masteredByLang.ja} ياباني · ${masteredByLang.ko} كوري · ${masteredByLang.zh} صيني`,
              `${masteredByLang.ja} JP · ${masteredByLang.ko} KR · ${masteredByLang.zh} CN`
            ),
            icon: Target,
            accent: 'text-navy',
          },
          {
            label: L('متوسط دقة الخط', 'Avg Stroke Accuracy'),
            value: `${user.avgAccuracy || 0}%`,
            sub: L('بناءً على ترتيب واتجاه الخطوط', 'Based on stroke order & direction'),
            icon: Feather,
            accent: 'text-vermilion',
          },
          {
            label: L('إجمالي الخطوط المرسومة', 'Total Strokes Drawn'),
            value: user.totalStrokes.toLocaleString('en-US'),
            sub: L('كل خط يرسّخ الذاكرة العضلية', 'Every stroke builds muscle memory'),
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
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-navy">
                  {L('خريطة إتقان الحروف', 'Writing Mastery Map')}
                </h2>
                <p className="text-xs text-ink-muted">
                  {L(
                    g(
                      'اضغطي على أي حرف للانتقال مباشرة إلى صفحة كتابته بالقلم.',
                      'اضغط على أي حرف للانتقال مباشرة إلى صفحة كتابته بالقلم.'
                    ),
                    'Tap any character to jump straight into its guided writing practice.'
                  )}
                </p>
              </div>
              {getScriptLanguage(matrixScript) === 'ja' && (
                <div className="flex bg-washi rounded-xl p-1 border border-washi-border">
                  <button
                    type="button"
                    onClick={() => setMatrixScript('hiragana')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      matrixScript === 'hiragana' ? 'bg-navy text-white' : 'text-ink-muted'
                    }`}
                  >
                    {L('هيراغانا', 'Hiragana')} ({hiraganaMastered}/{HIRAGANA_COUNT})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMatrixScript('katakana')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      matrixScript === 'katakana' ? 'bg-navy text-white' : 'text-ink-muted'
                    }`}
                  >
                    {L('كاتاكانا', 'Katakana')} ({katakanaMastered}/{KATAKANA_COUNT})
                  </button>
                </div>
              )}
              {getScriptLanguage(matrixScript) === 'ko' && (
                <div className="flex bg-washi rounded-xl p-1 border border-washi-border">
                  <button
                    type="button"
                    onClick={() => setMatrixScript('hangul_consonants')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      matrixScript === 'hangul_consonants' ? 'bg-navy text-white' : 'text-ink-muted'
                    }`}
                  >
                    {L('السواكن', 'Consonants')} ({koConsMastered}/{KOREAN_CONSONANTS_COUNT})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMatrixScript('hangul_vowels')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      matrixScript === 'hangul_vowels' ? 'bg-navy text-white' : 'text-ink-muted'
                    }`}
                  >
                    {L('حروف العلة', 'Vowels')} ({koVowelsMastered}/{KOREAN_VOWELS_COUNT})
                  </button>
                </div>
              )}
              {getScriptLanguage(matrixScript) === 'zh' && (
                <span className="px-3 py-1.5 rounded-xl bg-washi border border-washi-border text-xs font-bold text-navy">
                  HSK 1 ({hanziMastered}/{HANZI_COUNT})
                </span>
              )}
            </div>

            <LearningLangBar
              value={getScriptLanguage(matrixScript)}
              onChange={handleMatrixLangChange}
              masteredCounts={masteredByLang}
              compact
            />
          </div>

          <div className="space-y-4">
            {(
              ['basic', 'dakuten', 'handakuten', 'tense', 'compound', 'radical', 'hsk1'] as KanaVariant[]
            ).map((variantKey) => {
              const variantChars = scriptChars.filter((k) => k.variant === variantKey);
              if (variantChars.length === 0) return null;
              const vMeta = getKanaVariantMeta(variantKey, lang);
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
                          className={`py-2.5 px-0.5 rounded-2xl border text-center transition hover:scale-105 ${
                            mastered
                              ? 'bg-navy text-white border-navy shadow-2xs'
                              : started
                                ? 'bg-vermilion-soft text-vermilion-dark border-vermilion/35'
                                : 'bg-washi/60 text-ink border-washi-border hover:bg-washi-deep'
                          }`}
                          title={`${k.char} (${isEn ? k.romaji : k.arabic}) — ${vMeta.fullLabel} — ${p?.mastery ?? 0}%`}
                        >
                          <div className="font-jp-hand text-xl leading-none">{k.char}</div>
                          <div
                            className={`text-[10px] mt-1 truncate ${mastered ? 'text-washi/80' : 'text-ink-muted'}`}
                          >
                            {isEn
                              ? k.script === 'hanzi'
                                ? HANZI_ENGLISH_MEANINGS[k.char] ?? k.romaji
                                : k.romaji
                              : k.arabic.split(' (')[0]}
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
              <span className="w-3 h-3 rounded bg-navy" /> {L('متقن (85%+)', 'Mastered (85%+)')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-vermilion-soft border border-vermilion/40" />{' '}
              {L('قيد التمرين', 'In Progress')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-washi border border-washi-border" />{' '}
              {L('لم يبدأ بعد', 'Not Started')}
            </span>
          </div>
        </div>

        {/* Earned Hanko Seals + Recent Logs */}
        <div className="lg:col-span-4 space-y-5">
          {/* Seals Collection */}
          <div className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy text-base">
                {L('أختام الهانكو المكتسبة', 'Earned Hanko Seals')}
              </h3>
              <span className="text-xs font-bold text-vermilion">
                {seals.length} {L('ختم', seals.length === 1 ? 'seal' : 'seals')}
              </span>
            </div>
            {seals.length === 0 ? (
              <p className="text-xs text-ink-muted">
                {L(
                  g('تدرّبي على أول حرف للحصول على ختمك الأول!', 'تدرّب على أول حرف للحصول على ختمك الأول!'),
                  'Practice your first character to earn your first seal!'
                )}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {seals.map((s) => (
                  <div
                    key={s.sealKey}
                    className="flex items-center gap-2.5 bg-washi/55 border border-washi-border rounded-2xl p-2.5"
                  >
                    <HankoBadge text={s.kanji} color={s.color} size="sm" />
                    <span className="text-xs font-semibold text-ink leading-tight">
                      {localizeSealTitle(s.title, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={onGoToEvents}
              className="w-full py-2 rounded-xl bg-washi text-navy text-xs font-bold border border-washi-border hover:bg-washi-deep transition"
            >
              {L(
                g('شاركي في الفعاليات لكسب أختام جديدة', 'شارك في الفعاليات لكسب أختام جديدة'),
                'Join Live Events to Earn New Seals'
              )}
            </button>
          </div>

          {/* Recent Practice History */}
          <div className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-navy text-base flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-vermilion" />
              <span>{L('آخر التمارين', 'Recent Practice')}</span>
            </h3>
            {recentLogs.length === 0 ? (
              <p className="text-xs text-ink-muted py-3 text-center">
                {L(
                  g(
                    'لم تسجّلي تمارين بعد — ابدئي من قسم الدروس!',
                    'لم تسجّل تمارين بعد — ابدأ من قسم الدروس!'
                  ),
                  'No practice recorded yet — start in Lessons!'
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
                            ? L('اختبار ذاكرة', 'Memory Test')
                            : log.mode === 'free'
                              ? L('خط حر', 'Freehand')
                              : L('تتبع موجه', 'Guided Trace')}
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          {L(`دقة ${log.accuracy}%`, `${log.accuracy}% accuracy`)}
                        </div>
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

      {/* Weekly Email Reminder Preferences Card */}
      <div className="bg-white border border-washi-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-bold text-navy text-base flex items-center gap-2">
              <Mail className="w-4 h-4 text-vermilion" />
              <span>{L('التذكير الأسبوعي بالبريد الإلكتروني', 'Weekly Practice Reminder Email')}</span>
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed max-w-xl">
              {L(
                'رسالة هادئة واحدة كل يوم خميس الساعة 6:00 مساءً بتوقيت السعودية تلخّص تقدّمك وتذكّرك بممارسة الكتابة عبر بريدك المسجّل.',
                'One calm email every Thursday at 6:00 PM Riyadh time summarizing your mastery progress and nudging you to practice.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={savingReminder}
              onClick={handleToggleWeeklyReminder}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                (user.weeklyReminderOptIn ?? true)
                  ? 'bg-navy text-white border-navy hover:bg-navy-dark'
                  : 'bg-washi text-ink-muted border-washi-border hover:text-navy'
              }`}
            >
              {(user.weeklyReminderOptIn ?? true)
                ? L('مفعّل · اضغط للإيقاف', 'Enabled · Click to Pause')
                : L('متوقف · اضغط للتفعيل', 'Paused · Click to Enable')}
            </button>
            <button
              type="button"
              disabled={sendingTestMail}
              onClick={handleSendTestReminder}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-washi border border-washi-border text-navy text-xs font-semibold hover:bg-washi-deep disabled:opacity-50 transition"
            >
              <Send className="w-3.5 h-3.5 text-vermilion" />
              <span>
                {sendingTestMail
                  ? L('جاري الإرسال...', 'Sending...')
                  : L('إرسال رسالة تجريبية', 'Send Test Email')}
              </span>
            </button>
          </div>
        </div>
        {reminderNotice && (
          <div
            className={`text-xs px-3.5 py-2 rounded-xl border ${
              reminderNotice.type === 'success'
                ? 'bg-washi/80 border-navy/20 text-navy'
                : 'bg-vermilion-soft/70 border-vermilion/30 text-vermilion-dark'
            }`}
          >
            {reminderNotice.text}
          </div>
        )}
      </div>

      {/* Account Management / Delete Account Card */}
      <div className="bg-white border border-vermilion/25 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-navy text-base flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-vermilion" />
            <span>{L('حذف الحساب', 'Delete Account')}</span>
          </h3>
          <p className="text-xs text-ink-muted leading-relaxed max-w-xl">
            {L(
              g(
                'يمكنكِ حذف حسابكِ نهائياً في أي وقت. سيؤدي هذا الإجراء إلى مسح جميع بياناتكِ، تقدمكِ في الحروف، وسجل تمارينكِ وأختامكِ بشكل دائم ولا يمكن التراجع عنه.',
                'يمكنك حذف حسابك نهائياً في أي وقت. سيؤدي هذا الإجراء إلى مسح جميع بياناتك، تقدمك في الحروف، وسجل تمارينك وأختامك بشكل دائم ولا يمكن التراجع عنه.'
              ),
              'You can permanently delete your account at any time. This erases your profile, kana mastery progress, practice logs, and earned seals and cannot be undone.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={openDeleteModal}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-vermilion/40 bg-vermilion-soft/70 text-vermilion-dark text-xs font-bold hover:bg-vermilion hover:text-white transition shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{L('حذف الحساب نهائياً', 'Permanently Delete Account')}</span>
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
                  <h3 className="font-bold text-navy text-base">
                    {L('تأكيد حذف الحساب', 'Confirm Account Deletion')}
                  </h3>
                  <p className="text-[11px] text-ink-muted">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                className="p-1.5 rounded-xl bg-washi text-ink-muted hover:text-navy transition"
                aria-label={L('إغلاق', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-vermilion-soft/50 border border-vermilion/25 rounded-2xl p-3.5 space-y-1.5 text-xs text-ink leading-relaxed">
              <p className="font-bold text-vermilion-dark">
                {L(
                  g('هل أنتِ متأكدة من حذف حسابكِ نهائياً؟', 'هل أنت متأكد من حذف حسابك نهائياً؟'),
                  'Are you sure you want to permanently delete your account?'
                )}
              </p>
              <ul className={`list-disc ${isEn ? 'pl-4' : 'pr-4'} space-y-0.5 text-ink-muted`}>
                <li>
                  {L(
                    'سيتم حذف ملفك الشخصي وختم الهانكو والبريد الإلكتروني.',
                    'Your profile, hanko seal, and email address will be removed.'
                  )}
                </li>
                <li>
                  {L(
                    'سيتم مسح جميع نقاطك، تقدمك في الهيراغانا والكاتاكانا، والأختام المكتسبة.',
                    'All points, Hiragana & Katakana mastery, and earned seals will be erased.'
                  )}
                </li>
                <li>
                  {L(
                    'لا يمكن استرجاع الحساب أو البيانات بعد الحذف.',
                    'This action cannot be reversed once confirmed.'
                  )}
                </li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-navy">
                {isEn ? (
                  <>
                    To confirm, type <span className="font-bold text-vermilion">DELETE</span> below:
                  </>
                ) : (
                  <>
                    {g('للمتابعة، اكتبي كلمة', 'للمتابعة، اكتب كلمة')}{' '}
                    <span className="font-bold text-vermilion">حذف</span> في الحقل أدناه:
                  </>
                )}
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => {
                  setDeleteConfirmText(e.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                placeholder={deleteKeyword}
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
                {L('إلغاء', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={deletingAccount || !isDeleteConfirmed}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-bold hover:bg-vermilion-dark transition disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deletingAccount
                    ? L('جاري حذف الحساب...', 'Deleting...')
                    : L('تأكيد الحذف نهائياً', 'Delete Forever')}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
