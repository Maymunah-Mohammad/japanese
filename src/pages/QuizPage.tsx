import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Lightbulb,
  ChevronLeft,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Shuffle,
  Award,
  Brain,
} from 'lucide-react';
import { KANA_LIST, getKanaVariantMeta, type KanaChar } from '../data/kanaData';
import { WritingCanvas } from '../components/WritingCanvas';
import { speakJapanese } from '../lib/strokeEvaluator';
import { api, type CharacterProgressItem, type User } from '../lib/api';
import { useGender } from '../lib/gender';

type QuizScope =
  | 'h_basic'
  | 'h_three'
  | 'h_all'
  | 'k_basic'
  | 'k_all'
  | 'practiced';

interface CardResult {
  kana: KanaChar;
  accuracy: number;
  hintsUsed: number;
  passed: boolean;
}

interface QuizPageProps {
  user: User | null;
  progressMap: Map<string, CharacterProgressItem>;
  onPracticeSaved: (updatedUser?: User) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizPage: React.FC<QuizPageProps> = ({
  user,
  progressMap,
  onPracticeSaved,
}) => {
  const { g } = useGender();

  const [scope, setScope] = useState<QuizScope>('h_basic');
  const [deckSize, setDeckSize] = useState<5 | 10 | 15>(5);
  const [autoAudio, setAutoAudio] = useState(true);

  const [deck, setDeck] = useState<KanaChar[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [hintStrokes, setHintStrokes] = useState(0);
  const [cardResult, setCardResult] = useState<{
    accuracy: number;
    passed: boolean;
    improved?: boolean;
    previousBest?: number;
    bestAccuracy?: number;
    pointsEarned?: number;
  } | null>(null);
  const [results, setResults] = useState<CardResult[]>([]);
  const [finished, setFinished] = useState(false);
  const [canvasReset, setCanvasReset] = useState(0);

  const practicedKana = useMemo(
    () => KANA_LIST.filter((k) => (progressMap.get(k.char)?.attempts ?? 0) > 0),
    [progressMap]
  );

  const getPool = (selectedScope: QuizScope): KanaChar[] => {
    switch (selectedScope) {
      case 'h_basic':
        return KANA_LIST.filter((k) => k.groupId === 'h-a' || k.groupId === 'h-ka');
      case 'h_three':
        return KANA_LIST.filter(
          (k) => k.groupId === 'h-a' || k.groupId === 'h-ka' || k.groupId === 'h-sa'
        );
      case 'h_all':
        return KANA_LIST.filter((k) => k.script === 'hiragana');
      case 'k_basic':
        return KANA_LIST.filter((k) => k.groupId === 'k-a' || k.groupId === 'k-ka');
      case 'k_all':
        return KANA_LIST.filter((k) => k.script === 'katakana');
      case 'practiced':
        return practicedKana.length > 0
          ? practicedKana
          : KANA_LIST.filter((k) => k.groupId === 'h-a' || k.groupId === 'h-ka');
    }
  };

  const startQuiz = (customCards?: KanaChar[]) => {
    const pool = customCards && customCards.length > 0 ? customCards : getPool(scope);
    const chosen = shuffleArray(pool).slice(0, Math.min(deckSize, pool.length));
    setDeck(chosen);
    setCardIdx(0);
    setHintStrokes(0);
    setCardResult(null);
    setResults([]);
    setFinished(false);
    setCanvasReset((s) => s + 1);
  };

  const currentCard = deck[cardIdx] ?? null;

  // Auto-play Japanese pronunciation whenever a new card appears!
  useEffect(() => {
    if (!currentCard || finished || !autoAudio) return;
    const t = window.setTimeout(() => {
      speakJapanese(currentCard.char);
    }, 220);
    return () => window.clearTimeout(t);
  }, [currentCard?.char, cardIdx, finished, autoAudio]);

  const handleRevealNextStrokeHint = () => {
    if (!currentCard) return;
    if (hintStrokes < currentCard.strokes.length) {
      setHintStrokes((h) => h + 1);
    }
  };

  const handleCardEvaluated = async (res: {
    accuracy: number;
    strokesCount: number;
    dataUrl: string;
    feedbackAr: string;
  }) => {
    if (!currentCard || cardResult) return;
    const passed = res.accuracy >= 65;

    let improved = false;
    let previousBest = progressMap.get(currentCard.char)?.bestAccuracy ?? 0;
    let bestAccuracy = Math.max(previousBest, res.accuracy);
    let pointsEarned = 0;

    try {
      const apiRes = await api.submitPractice({
        charId: currentCard.char,
        script: currentCard.script,
        mode: 'memory',
        accuracy: res.accuracy,
        strokesCount: res.strokesCount,
      });
      improved = apiRes.improved;
      previousBest = apiRes.previousBest;
      bestAccuracy = apiRes.bestAccuracy;
      pointsEarned = apiRes.pointsEarned;
      onPracticeSaved(apiRes.user);
    } catch {
      // non-blocking
    }

    setCardResult({
      accuracy: res.accuracy,
      passed,
      improved,
      previousBest,
      bestAccuracy,
      pointsEarned,
    });
    setResults((prev) => [
      ...prev,
      {
        kana: currentCard,
        accuracy: res.accuracy,
        hintsUsed: hintStrokes,
        passed,
      },
    ]);
  };

  const handleNextCard = () => {
    if (cardIdx + 1 >= deck.length) {
      setFinished(true);
      return;
    }
    setCardIdx((i) => i + 1);
    setHintStrokes(0);
    setCardResult(null);
    setCanvasReset((s) => s + 1);
  };

  // ---------------- QUIZ FINISHED SUMMARY ----------------
  if (finished && results.length > 0) {
    const avgAcc = Math.round(results.reduce((s, r) => s + r.accuracy, 0) / results.length);
    const passedCount = results.filter((r) => r.passed).length;
    const totalHints = results.reduce((s, r) => s + r.hintsUsed, 0);
    const needsReview = results.filter((r) => r.accuracy < 80 || r.hintsUsed > 0);

    return (
      <div className="space-y-6">
        <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute -left-4 -bottom-8 font-jp-serif text-[140px] text-white/5 select-none pointer-events-none">
            試験
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-vermilion px-3 py-1 rounded-full">
                <Award className="w-3.5 h-3.5" />
                <span>انتهى الاختبار</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                {g('نتيجة اختبارك الذاتي', 'نتيجة اختبارك الذاتي')}
              </h1>
              <p className="text-sm text-washi/80">
                {avgAcc >= 85
                  ? g('أداء ممتاز وذاكرة قوية جداً في كتابة الحروف!', 'أداء ممتاز وذاكرة قوية جداً في كتابة الحروف!')
                  : g(
                      'تقدم جميل! راجعي الحروف التي احتاجت تلميحاً لتثبيتها أكثر.',
                      'تقدم جميل! راجع الحروف التي احتاجت تلميحاً لتثبيتها أكثر.'
                    )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {needsReview.length > 0 && (
                <button
                  type="button"
                  onClick={() => startQuiz(needsReview.map((r) => r.kana))}
                  className="px-4 py-2.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-bold hover:bg-vermilion-dark transition"
                >
                  إعادة الحروف الصعبة ({needsReview.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => startQuiz()}
                className="px-4 py-2.5 rounded-xl bg-washi text-navy text-xs sm:text-sm font-bold hover:bg-white transition"
              >
                اختبار جديد
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeck([]);
                  setFinished(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-white border border-white/15 text-xs sm:text-sm font-semibold hover:bg-white/20 transition"
              >
                تغيير النطاق
              </button>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white border border-washi-border rounded-3xl p-5 text-center space-y-1">
            <div className="text-xs text-ink-muted font-medium">متوسط الدقة</div>
            <div className="text-3xl font-bold text-navy">{avgAcc}%</div>
          </div>
          <div className="bg-white border border-washi-border rounded-3xl p-5 text-center space-y-1">
            <div className="text-xs text-ink-muted font-medium">البطاقات الناجحة</div>
            <div className="text-3xl font-bold text-vermilion" dir="ltr">
              {passedCount} / {results.length}
            </div>
          </div>
          <div className="bg-white border border-washi-border rounded-3xl p-5 text-center space-y-1">
            <div className="text-xs text-ink-muted font-medium">التلميحات المستخدمة</div>
            <div className="text-3xl font-bold text-ink">{totalHints}</div>
          </div>
        </div>

        {/* Per-card breakdown */}
        <div className="bg-white border border-washi-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-navy text-base">تفاصيل البطاقات</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {results.map((r, i) => (
              <div
                key={`${r.kana.char}-${i}`}
                className={`p-4 rounded-2xl border text-center space-y-2 ${
                  r.passed && r.hintsUsed === 0
                    ? 'bg-navy/5 border-navy/25'
                    : r.passed
                      ? 'bg-washi/70 border-washi-border'
                      : 'bg-vermilion-soft/50 border-vermilion/35'
                }`}
              >
                <div className="font-jp-hand text-4xl text-navy leading-none">{r.kana.char}</div>
                <div className="text-xs font-bold text-ink">
                  {r.kana.arabic} · <span className="text-vermilion uppercase">{r.kana.romaji}</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      r.passed ? 'bg-navy text-white' : 'bg-vermilion text-white'
                    }`}
                  >
                    {r.accuracy}%
                  </span>
                  {r.hintsUsed > 0 && (
                    <span className="text-ink-muted">· {r.hintsUsed} تلميح</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- ACTIVE FLASHCARD TEST STAGE ----------------
  if (currentCard) {
    const hintsExhausted = hintStrokes >= currentCard.strokes.length;
    const progressPct = Math.round(((cardIdx + (cardResult ? 1 : 0)) / deck.length) * 100);

    return (
      <div className="space-y-5">
        {/* Top Quiz Progress Header */}
        <div className="bg-white border border-washi-border rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeck([]);
                  setFinished(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-washi text-navy text-xs font-bold hover:bg-washi-deep transition"
              >
                إنهاء الاختبار
              </button>
              <span className="text-sm font-bold text-navy">
                البطاقة{' '}
                <span dir="ltr" className="inline-block">
                  {cardIdx + 1} / {deck.length}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setAutoAudio((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                autoAudio
                  ? 'bg-navy/10 text-navy border-navy/20'
                  : 'bg-washi text-ink-muted border-washi-border'
              }`}
            >
              {autoAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{autoAudio ? 'الصوت التلقائي: مفعل' : 'الصوت التلقائي: متوقف'}</span>
            </button>
          </div>
          <div className="h-2 rounded-full bg-washi-deep overflow-hidden">
            <div
              className="h-full rounded-full bg-vermilion transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 2-Column Flashcard + Apple Pencil Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Arabic Flashcard Prompt & Step-by-Step Hint Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-5 text-center">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-washi text-navy border border-washi-border">
                    {currentCard.script === 'hiragana' ? 'هيراغانا · ひらがな' : 'كاتاكانا · カタカナ'}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                      getKanaVariantMeta(currentCard.variant).pillClass
                    }`}
                  >
                    {getKanaVariantMeta(currentCard.variant).shortLabel}
                  </span>
                </div>
                <span className="text-xs font-semibold text-ink-muted">
                  عدد الخطوط: <strong className="text-navy">{currentCard.strokes.length}</strong>
                </span>
              </div>

              {/* Big Arabic Sound Card */}
              <div className="py-5 px-4 rounded-3xl bg-washi/70 border border-washi-border space-y-2">
                <div className="text-xs text-ink-muted font-medium">
                  {g('استمعي للصوت واكتبي هذا الحرف بالقلم', 'استمع للصوت واكتب هذا الحرف بالقلم')}
                </div>
                <div className="text-6xl sm:text-7xl font-bold text-navy leading-tight">
                  {currentCard.arabic}
                </div>
                <div className="text-lg font-bold text-vermilion uppercase tracking-widest">
                  {currentCard.romaji}
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => speakJapanese(currentCard.char)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy-light transition"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>إعادة سماع الصوت</span>
                  </button>
                </div>
              </div>

              {/* Progressive One-Stroke-at-a-Time Hint Control */}
              {!cardResult && (
                <div className="bg-vermilion-soft/45 border border-vermilion/25 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-vermilion-dark flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-vermilion" />
                      <span>مساعدة ترتيب الخطوط</span>
                    </span>
                    <span className="font-bold text-navy" dir="ltr">
                      {hintStrokes} / {currentCard.strokes.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={hintsExhausted}
                    onClick={handleRevealNextStrokeHint}
                    className="w-full py-2.5 px-4 rounded-xl bg-white border border-vermilion/35 text-vermilion-dark font-bold text-xs sm:text-sm hover:bg-vermilion hover:text-white disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-vermilion-dark transition flex items-center justify-center gap-2"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>
                      {hintsExhausted
                        ? 'تم إظهار جميع خطوات هذا الحرف'
                        : `تلميح: أظهر الخط رقم ${hintStrokes + 1}`}
                    </span>
                  </button>
                  <p className="text-[11px] text-ink-muted leading-relaxed">
                    كل ضغطة تُظهر لك خطاً واحداً فقط بالترتيب واتجاه السهم على الورقة.
                  </p>
                </div>
              )}

              {/* Card Result Reveal */}
              {cardResult && (
                <div className="space-y-4">
                  <div
                    className={`rounded-2xl p-4 border text-right space-y-2 ${
                      cardResult.passed
                        ? 'bg-navy text-white border-navy'
                        : 'bg-vermilion-soft text-vermilion-dark border-vermilion/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        {cardResult.passed ? (
                          <CheckCircle2 className="w-5 h-5 text-washi" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-vermilion" />
                        )}
                        <span>
                          {cardResult.passed
                            ? g('أحسنتِ! إجابة صحيحة', 'أحسنت! إجابة صحيحة')
                            : g('محاولة قريبة — شاهدي الشكل الصحيح', 'محاولة قريبة — شاهد الشكل الصحيح')}
                        </span>
                      </div>
                      <span className="font-bold text-base">{cardResult.accuracy}%</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-current/15">
                      <div>
                        <div className="text-[11px] opacity-80">الحرف الصحيح والمثال</div>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="font-jp-hand text-3xl font-bold">{currentCard.char}</span>
                          <span className="text-xs opacity-90">
                            {currentCard.example.jp} — {currentCard.example.ar}
                          </span>
                        </div>
                      </div>
                    </div>

                    {cardResult.bestAccuracy !== undefined && cardResult.bestAccuracy > 0 && (
                      <div className="text-[11px] pt-1 opacity-90">
                        {cardResult.improved
                          ? `رقم قياسي جديد لهذا الحرف! (${cardResult.bestAccuracy}%)`
                          : `أعلى درجة سابقة لهذا الحرف: ${cardResult.bestAccuracy}%`}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="w-full py-3 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition flex items-center justify-center gap-2 shadow-xs"
                  >
                    <span>
                      {cardIdx + 1 >= deck.length ? 'عرض نتيجة الاختبار' : 'البطاقة التالية'}
                    </span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Apple Pencil Writing Surface */}
          <div className="lg:col-span-7 bg-washi-deep/45 border border-washi-border rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-3">
            <WritingCanvas
              kana={currentCard}
              mode="memory"
              resetSignal={canvasReset}
              revealedHintStrokes={hintStrokes}
              submitLabel="تحقق من كتابتي"
              onComplete={handleCardEvaluated}
            />
          </div>
        </div>
      </div>
    );
  }

  // ---------------- QUIZ SETUP LOBBY ----------------
  const scopes: Array<{ id: QuizScope; title: string; sub: string; count: number }> = [
    { id: 'h_basic', title: 'الهيراغانا الأولى (あ・か)', sub: 'حروف العلة وصف الكاف ومشتقاته', count: getPool('h_basic').length },
    { id: 'h_three', title: 'أول 3 صفوف هيراغانا (あ・か・さ)', sub: 'مثالي للمبتدئين مع المشتقات', count: getPool('h_three').length },
    { id: 'h_all', title: 'كل الهيراغانا', sub: 'الأساسية والمشتقة (゛ و ゜)', count: getPool('h_all').length },
    { id: 'k_basic', title: 'بداية الكاتاكانا (ア・カ)', sub: 'حروف العلة وصف الكاف ومشتقاته', count: getPool('k_basic').length },
    { id: 'k_all', title: 'كل الكاتاكانا', sub: 'الأساسية والمشتقة (゛ و ゜)', count: getPool('k_all').length },
    ...(user && practicedKana.length > 0
      ? [
          {
            id: 'practiced' as const,
            title: g('حروفي التي تدرّبتُ عليها', 'حروفي التي تدرّبتُ عليها'),
            sub: 'مراجعة مخصصة لحروفك',
            count: practicedKana.length,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-8 font-jp-serif text-[140px] text-white/5 select-none pointer-events-none">
          記憶
        </div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold bg-vermilion px-3 py-1 rounded-full">
            <Brain className="w-3.5 h-3.5" />
            <span>بطاقات عربية + صوت تلقائي + تلميح خطوة بخطوة</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">اختبر نفسك</h1>
          <p className="text-sm text-washi/85 leading-relaxed">
            {g(
              'ستظهر لكِ بطاقات بالحرف بالعربي مع نطقه الياباني تلقائياً لتكتبيه بقلمك من ذاكرتك، مع إمكانية طلب تلميح يُظهر لكِ خطاً واحداً في كل مرة عند الحاجة.',
              'ستظهر لك بطاقات بالحرف بالعربي مع نطقه الياباني تلقائياً لتكتبه بقلمك من ذاكرتك، مع إمكانية طلب تلميح يُظهر لك خطاً واحداً في كل مرة عند الحاجة.'
            )}
          </p>
        </div>
      </div>

      {/* Setup Card */}
      <div className="bg-white border border-washi-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
        <div className="space-y-3">
          <h2 className="font-bold text-navy text-base">1. {g('اختاري', 'اختر')} مجموعة الحروف</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {scopes.map((s) => {
              const active = scope === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScope(s.id)}
                  className={`text-right p-4 rounded-2xl border transition space-y-1 ${
                    active
                      ? 'bg-navy text-white border-navy shadow-xs'
                      : 'bg-washi/55 text-ink border-washi-border hover:border-navy/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{s.title}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        active ? 'bg-vermilion text-white' : 'bg-white text-navy'
                      }`}
                    >
                      {s.count}
                    </span>
                  </div>
                  <div className={`text-xs ${active ? 'text-washi/80' : 'text-ink-muted'}`}>
                    {s.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-washi-border">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-navy">2. عدد البطاقات</div>
            <div className="inline-flex bg-washi rounded-xl p-1 border border-washi-border">
              {([5, 10, 15] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDeckSize(n)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                    deckSize === n ? 'bg-navy text-white' : 'text-ink-muted hover:text-navy'
                  }`}
                >
                  {n} {n === 15 ? 'بطاقة' : 'بطاقات'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAutoAudio((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition ${
                autoAudio
                  ? 'bg-navy/10 text-navy border-navy/20'
                  : 'bg-washi text-ink-muted border-washi-border'
              }`}
            >
              {autoAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{autoAudio ? 'نطق تلقائي مفعل' : 'نطق تلقائي متوقف'}</span>
            </button>

            <button
              type="button"
              onClick={() => startQuiz()}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>{g('ابدئي الاختبار الآن', 'ابدأ الاختبار الآن')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
