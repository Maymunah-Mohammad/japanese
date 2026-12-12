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
import {
  getKanaVariantMeta,
  getScriptLanguage,
  getScriptSpeechLocale,
  type KanaChar,
  type LearningLang,
} from '../data/kanaData';
import { ALL_CHARACTERS, getCharsForLang, HANZI_COUNT } from '../data/curriculumRegistry';
import { WritingCanvas } from '../components/WritingCanvas';
import { LearningLangBar } from '../components/LearningLangBar';
import { BotanicalDecor } from '../components/BotanicalDecor';
import { speakText } from '../lib/strokeEvaluator';
import { api, type CharacterProgressItem, type User } from '../lib/api';
import { useGender } from '../lib/gender';
import { useLang, localizeExampleMeaning, HANZI_ENGLISH_MEANINGS } from '../lib/i18n';
import { useLearningLang } from '../lib/learningLang';

type QuizScope =
  | 'h_basic'
  | 'h_three'
  | 'h_all'
  | 'k_basic'
  | 'k_all'
  | 'ko_cons'
  | 'ko_vowels'
  | 'ko_all'
  | 'zh_numbers'
  | 'zh_nature'
  | 'zh_daily'
  | 'zh_all'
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
  const { lang, isEn, L } = useLang();
  const { learningLang, setLearningLang } = useLearningLang();

  const defaultScopeForLang = (course: LearningLang): QuizScope =>
    course === 'ko' ? 'ko_cons' : course === 'zh' ? 'zh_numbers' : 'h_basic';

  const [scope, setScope] = useState<QuizScope>(() => defaultScopeForLang(learningLang));
  const [deckSize, setDeckSize] = useState<5 | 10 | 15>(5);
  const [autoAudio, setAutoAudio] = useState(true);

  const handleSwitchCourse = (nextCourse: LearningLang) => {
    setLearningLang(nextCourse);
    setScope(defaultScopeForLang(nextCourse));
  };

  useEffect(() => {
    const isJaScope = ['h_basic', 'h_three', 'h_all', 'k_basic', 'k_all'].includes(scope);
    const isKoScope = ['ko_cons', 'ko_vowels', 'ko_all'].includes(scope);
    const isZhScope = ['zh_numbers', 'zh_nature', 'zh_daily', 'zh_all'].includes(scope);
    if (
      (learningLang === 'ja' && !isJaScope && scope !== 'practiced') ||
      (learningLang === 'ko' && !isKoScope && scope !== 'practiced') ||
      (learningLang === 'zh' && !isZhScope && scope !== 'practiced')
    ) {
      setScope(defaultScopeForLang(learningLang));
    }
  }, [learningLang, scope]);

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

  const langChars = useMemo(() => getCharsForLang(learningLang), [learningLang]);

  const practicedKana = useMemo(
    () => langChars.filter((k) => (progressMap.get(k.char)?.attempts ?? 0) > 0),
    [langChars, progressMap]
  );

  const masteredByLang = useMemo<Record<LearningLang, number>>(() => {
    const counts: Record<LearningLang, number> = { ja: 0, ko: 0, zh: 0 };
    for (const p of progressMap.values()) {
      if (p.mastered) {
        counts[getScriptLanguage(p.script)] += 1;
      }
    }
    return counts;
  }, [progressMap]);

  const getPool = (selectedScope: QuizScope): KanaChar[] => {
    switch (selectedScope) {
      case 'h_basic':
        return ALL_CHARACTERS.filter((k) => k.groupId === 'h-a' || k.groupId === 'h-ka');
      case 'h_three':
        return ALL_CHARACTERS.filter(
          (k) => k.groupId === 'h-a' || k.groupId === 'h-ka' || k.groupId === 'h-sa'
        );
      case 'h_all':
        return ALL_CHARACTERS.filter((k) => k.script === 'hiragana');
      case 'k_basic':
        return ALL_CHARACTERS.filter((k) => k.groupId === 'k-a' || k.groupId === 'k-ka');
      case 'k_all':
        return ALL_CHARACTERS.filter((k) => k.script === 'katakana');
      case 'ko_cons':
        return ALL_CHARACTERS.filter((k) => k.script === 'hangul_consonants');
      case 'ko_vowels':
        return ALL_CHARACTERS.filter((k) => k.script === 'hangul_vowels');
      case 'ko_all':
        return getCharsForLang('ko');
      case 'zh_numbers':
        return ALL_CHARACTERS.filter(
          (k) =>
            k.groupId === 'zh-numbers' ||
            k.groupId === 'zh-time' ||
            k.groupId === 'zh-calendar'
        );
      case 'zh_nature':
        return ALL_CHARACTERS.filter(
          (k) =>
            k.groupId === 'zh-nature' ||
            k.groupId === 'zh-people' ||
            k.groupId === 'zh-family' ||
            k.groupId === 'zh-direction' ||
            k.groupId === 'zh-position'
        );
      case 'zh_daily':
        return ALL_CHARACTERS.filter(
          (k) =>
            k.groupId === 'zh-daily' ||
            k.groupId === 'zh-common' ||
            k.groupId === 'zh-pronouns' ||
            k.groupId === 'zh-particles' ||
            k.groupId === 'zh-courtesy' ||
            k.groupId === 'zh-verbs1' ||
            k.groupId === 'zh-verbs2' ||
            k.groupId === 'zh-modals' ||
            k.groupId === 'zh-food' ||
            k.groupId === 'zh-places' ||
            k.groupId === 'zh-tech' ||
            k.groupId === 'zh-travel'
        );
      case 'zh_all':
        return getCharsForLang('zh');
      case 'practiced':
        return practicedKana.length > 0
          ? practicedKana
          : getPool(defaultScopeForLang(learningLang));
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

  // Auto-play pronunciation whenever a new card appears!
  useEffect(() => {
    if (!currentCard || finished || !autoAudio) return;
    const t = window.setTimeout(() => {
      speakText(currentCard.char, getScriptSpeechLocale(currentCard.script));
    }, 220);
    return () => window.clearTimeout(t);
  }, [currentCard?.char, currentCard?.script, cardIdx, finished, autoAudio]);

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
          <BotanicalDecor lang={learningLang} placement="hero" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-vermilion px-3 py-1 rounded-full">
                <Award className="w-3.5 h-3.5" />
                <span>{L('انتهى الاختبار', 'Test Complete')}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                {L('نتيجة اختبارك الذاتي', 'Your Self-Test Results')}
              </h1>
              <p className="text-sm text-washi/80">
                {avgAcc >= 85
                  ? L(
                      'أداء ممتاز وذاكرة قوية جداً في كتابة الحروف!',
                      'Excellent recall and crisp calligraphy!'
                    )
                  : L(
                      g(
                        'تقدم جميل! راجعي الحروف التي احتاجت تلميحاً لتثبيتها أكثر.',
                        'تقدم جميل! راجع الحروف التي احتاجت تلميحاً لتثبيتها أكثر.'
                      ),
                      'Nice progress! Review the cards that needed hints to lock them in.'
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
                  {L(`إعادة الحروف الصعبة (${needsReview.length})`, `Retry Tricky Cards (${needsReview.length})`)}
                </button>
              )}
              <button
                type="button"
                onClick={() => startQuiz()}
                className="px-4 py-2.5 rounded-xl bg-washi text-navy text-xs sm:text-sm font-bold hover:bg-white transition"
              >
                {L('اختبار جديد', 'New Test')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeck([]);
                  setFinished(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-white border border-white/15 text-xs sm:text-sm font-semibold hover:bg-white/20 transition"
              >
                {L('تغيير النطاق', 'Change Scope')}
              </button>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white border border-washi-border rounded-3xl p-5 text-center space-y-1">
            <div className="text-xs text-ink-muted font-medium">{L('متوسط الدقة', 'Avg Accuracy')}</div>
            <div className="text-3xl font-bold text-navy">{avgAcc}%</div>
          </div>
          <div className="bg-white border border-washi-border rounded-3xl p-5 text-center space-y-1">
            <div className="text-xs text-ink-muted font-medium">{L('البطاقات الناجحة', 'Cards Passed')}</div>
            <div className="text-3xl font-bold text-vermilion" dir="ltr">
              {passedCount} / {results.length}
            </div>
          </div>
          <div className="bg-white border border-washi-border rounded-3xl p-5 text-center space-y-1">
            <div className="text-xs text-ink-muted font-medium">{L('التلميحات المستخدمة', 'Hints Used')}</div>
            <div className="text-3xl font-bold text-ink">{totalHints}</div>
          </div>
        </div>

        {/* Per-card breakdown */}
        <div className="bg-white border border-washi-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-navy text-base">{L('تفاصيل البطاقات', 'Card Breakdown')}</h2>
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
                  {isEn ? (
                    <span className="text-vermilion uppercase">{r.kana.romaji}</span>
                  ) : (
                    <>
                      {r.kana.arabic} · <span className="text-vermilion uppercase">{r.kana.romaji}</span>
                    </>
                  )}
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
                    <span className="text-ink-muted">
                      · {r.hintsUsed} {L('تلميح', r.hintsUsed === 1 ? 'hint' : 'hints')}
                    </span>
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
                {L('إنهاء الاختبار', 'End Test')}
              </button>
              <span className="text-sm font-bold text-navy">
                {L('البطاقة', 'Card')}{' '}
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
              <span>
                {autoAudio
                  ? L('الصوت التلقائي: مفعل', 'Auto Audio: On')
                  : L('الصوت التلقائي: متوقف', 'Auto Audio: Off')}
              </span>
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
          {/* Prompt & Step-by-Step Hint Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-5 text-center">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-washi text-navy border border-washi-border">
                    {currentCard.script === 'hiragana'
                      ? L('هيراغانا · ひらがな', 'Hiragana · ひらがな')
                      : currentCard.script === 'katakana'
                        ? L('كاتاكانا · カタカナ', 'Katakana · カタカナ')
                        : currentCard.script === 'hangul_consonants'
                          ? L('هانغل · سواكن', 'Hangul · Consonant')
                          : currentCard.script === 'hangul_vowels'
                            ? L('هانغل · علة', 'Hangul · Vowel')
                            : L('هانزي · HSK 1', 'Hanzi · HSK 1')}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                      getKanaVariantMeta(currentCard.variant, lang).pillClass
                    }`}
                  >
                    {getKanaVariantMeta(currentCard.variant, lang).shortLabel}
                  </span>
                </div>
                <span className="text-xs font-semibold text-ink-muted">
                  {L('عدد الخطوط:', 'Strokes:')}{' '}
                  <strong className="text-navy">{currentCard.strokes.length}</strong>
                </span>
              </div>

              {/* Big Sound Prompt Card */}
              <div className="py-5 px-4 rounded-3xl bg-washi/70 border border-washi-border space-y-2">
                <div className="text-xs text-ink-muted font-medium">
                  {L(
                    g('استمعي للصوت واكتبي هذا الحرف بالقلم', 'استمع للصوت واكتب هذا الحرف بالقلم'),
                    'Listen to the sound and write this character from memory'
                  )}
                </div>
                {isEn ? (
                  currentCard.script === 'hanzi' ? (
                    <>
                      <div className="text-4xl sm:text-5xl font-bold text-navy leading-tight">
                        {HANZI_ENGLISH_MEANINGS[currentCard.char] ?? currentCard.romaji}
                      </div>
                      <div className="text-lg font-bold text-vermilion tracking-wider">
                        {currentCard.romaji}
                      </div>
                    </>
                  ) : (
                    <div className="text-6xl sm:text-7xl font-bold text-navy leading-tight uppercase tracking-wider">
                      {currentCard.romaji}
                    </div>
                  )
                ) : (
                  <>
                    <div
                      className={`${
                        currentCard.script === 'hanzi' ? 'text-4xl sm:text-5xl' : 'text-6xl sm:text-7xl'
                      } font-bold text-navy leading-tight`}
                    >
                      {currentCard.arabic}
                    </div>
                    <div className="text-lg font-bold text-vermilion tracking-widest">
                      {currentCard.romaji}
                    </div>
                  </>
                )}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentCard.char, getScriptSpeechLocale(currentCard.script))
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy-light transition"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{L('إعادة سماع الصوت', 'Replay Audio')}</span>
                  </button>
                </div>
              </div>

              {/* Progressive One-Stroke-at-a-Time Hint Control */}
              {!cardResult && (
                <div className="bg-vermilion-soft/45 border border-vermilion/25 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-vermilion-dark flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-vermilion" />
                      <span>{L('مساعدة ترتيب الخطوط', 'Stroke Order Hint')}</span>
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
                        ? L('تم إظهار جميع خطوات هذا الحرف', 'All strokes revealed')
                        : L(
                            `تلميح: أظهر الخط رقم ${hintStrokes + 1}`,
                            `Hint: Reveal stroke #${hintStrokes + 1}`
                          )}
                    </span>
                  </button>
                  <p className="text-[11px] text-ink-muted leading-relaxed">
                    {L(
                      'كل ضغطة تُظهر لك خطاً واحداً فقط بالترتيب واتجاه السهم على الورقة.',
                      'Each tap reveals one stroke at a time in order with its direction arrow.'
                    )}
                  </p>
                </div>
              )}

              {/* Card Result Reveal */}
              {cardResult && (
                <div className="space-y-4">
                  <div
                    className={`rounded-2xl p-4 border text-start space-y-2 ${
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
                            ? L(g('أحسنتِ! إجابة صحيحة', 'أحسنت! إجابة صحيحة'), 'Well done! Correct')
                            : L(
                                g('محاولة قريبة — شاهدي الشكل الصحيح', 'محاولة قريبة — شاهد الشكل الصحيح'),
                                'Close try — compare with the correct form'
                              )}
                        </span>
                      </div>
                      <span className="font-bold text-base">{cardResult.accuracy}%</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-current/15">
                      <div>
                        <div className="text-[11px] opacity-80">
                          {L('الحرف الصحيح والمثال', 'Correct Character & Example')}
                        </div>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="font-jp-hand text-3xl font-bold">{currentCard.char}</span>
                          <span className="text-xs opacity-90">
                            <span className="font-jp-hand font-semibold text-sm">
                              {currentCard.example.jp}
                            </span>{' '}
                            — {localizeExampleMeaning(currentCard.example.ar, lang)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {cardResult.bestAccuracy !== undefined && cardResult.bestAccuracy > 0 && (
                      <div className="text-[11px] pt-1 opacity-90">
                        {cardResult.improved
                          ? L(
                              `رقم قياسي جديد لهذا الحرف! (${cardResult.bestAccuracy}%)`,
                              `New personal best! (${cardResult.bestAccuracy}%)`
                            )
                          : L(
                              `أعلى درجة سابقة لهذا الحرف: ${cardResult.bestAccuracy}%`,
                              `Previous personal best: ${cardResult.bestAccuracy}%`
                            )}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="w-full py-3 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition flex items-center justify-center gap-2 shadow-xs"
                  >
                    <span>
                      {cardIdx + 1 >= deck.length
                        ? L('عرض نتيجة الاختبار', 'View Test Results')
                        : L('البطاقة التالية', 'Next Card')}
                    </span>
                    <ChevronLeft className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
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
              submitLabel={L('تحقق من كتابتي', 'Check Writing')}
              onComplete={handleCardEvaluated}
            />
          </div>
        </div>
      </div>
    );
  }

  // ---------------- QUIZ SETUP LOBBY ----------------
  const scopesForLang: Array<{ id: QuizScope; title: string; sub: string; count: number }> =
    learningLang === 'ko'
      ? [
          {
            id: 'ko_cons',
            title: L('السواكن الكورية (ㄱ–ㅎ)', 'Korean Consonants (ㄱ–ㅎ)'),
            sub: L('الأساسية والمشدّدة معاً', 'Basic & double/tense consonants'),
            count: getPool('ko_cons').length,
          },
          {
            id: 'ko_vowels',
            title: L('حروف العلة الكورية (ㅏ–ㅢ)', 'Korean Vowels (ㅏ–ㅢ)'),
            sub: L('العمودية والأفقية والمركّبة', 'Vertical, horizontal & compound vowels'),
            count: getPool('ko_vowels').length,
          },
          {
            id: 'ko_all',
            title: L('كل الهانغل (40 حرفاً)', 'All Hangul (40 Jamo)'),
            sub: L('جدول الهانغل الكامل', 'Complete consonants & vowels'),
            count: getPool('ko_all').length,
          },
        ]
      : learningLang === 'zh'
        ? [
            {
              id: 'zh_numbers',
              title: L('الأرقام والوقت والتقويم', 'Numbers, Time & Calendar'),
              sub: L('الأرقام (一–十) والأيام والساعات والعمر', 'Numbers (一–十), days, hours & age'),
              count: getPool('zh_numbers').length,
            },
            {
              id: 'zh_nature',
              title: L('الطبيعة والناس والاتجاهات', 'Nature, Family & Positions'),
              sub: L('الجذور التصويرية والعائلة والطقس والجهات', 'Core radicals, family, weather & directions'),
              count: getPool('zh_nature').length,
            },
            {
              id: 'zh_daily',
              title: L('الأفعال والحياة اليومية والسفر', 'Verbs, Daily Life & Travel'),
              sub: L('الضمائر والأفعال والطعام والأماكن والمحادثة', 'Pronouns, verbs, dining, places & conversation'),
              count: getPool('zh_daily').length,
            },
            {
              id: 'zh_all',
              title: L(`كل رموز HSK 1 (${HANZI_COUNT} رمزاً)`, `All HSK 1 Hanzi (${HANZI_COUNT})`),
              sub: L('اختبار شامل لكامل منهج HSK 1', 'Complete HSK 1 Hanzi deck'),
              count: getPool('zh_all').length,
            },
          ]
        : [
            {
              id: 'h_basic',
              title: L('الهيراغانا الأولى (あ・か)', 'Starter Hiragana (あ・か)'),
              sub: L('حروف العلة وصف الكاف ومشتقاته', 'Vowels + K/G row'),
              count: getPool('h_basic').length,
            },
            {
              id: 'h_three',
              title: L('أول 3 صفوف هيراغانا (あ・か・さ)', 'First 3 Hiragana Rows (あ・か・さ)'),
              sub: L('مثالي للمبتدئين مع المشتقات', 'Great for beginners including dakuten'),
              count: getPool('h_three').length,
            },
            {
              id: 'h_all',
              title: L('كل الهيراغانا', 'All Hiragana'),
              sub: L('الأساسية والمشتقة (゛ و ゜)', 'Basic, dakuten (゛) & handakuten (゜)'),
              count: getPool('h_all').length,
            },
            {
              id: 'k_basic',
              title: L('بداية الكاتاكانا (ア・カ)', 'Starter Katakana (ア・カ)'),
              sub: L('حروف العلة وصف الكاف ومشتقاته', 'Vowels + K/G row'),
              count: getPool('k_basic').length,
            },
            {
              id: 'k_all',
              title: L('كل الكاتاكانا', 'All Katakana'),
              sub: L('الأساسية والمشتقة (゛ و ゜)', 'Basic, dakuten (゛) & handakuten (゜)'),
              count: getPool('k_all').length,
            },
          ];

  const scopes: Array<{ id: QuizScope; title: string; sub: string; count: number }> = [
    ...scopesForLang,
    ...(user && practicedKana.length > 0
      ? [
          {
            id: 'practiced' as const,
            title: L('حروفي التي تدرّبتُ عليها', 'My Practiced Characters'),
            sub: L('مراجعة مخصصة لحروفك في هذه اللغة', 'Custom review for this language'),
            count: practicedKana.length,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5">
      {/* Calm Learning Language Capsule Switcher */}
      <LearningLangBar
        value={learningLang}
        onChange={handleSwitchCourse}
        masteredCounts={masteredByLang}
      />

      {/* Hero Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-8 font-jp-serif text-[140px] text-white/5 select-none pointer-events-none">
          {learningLang === 'ko' ? '기억' : learningLang === 'zh' ? '記憶' : '記憶'}
        </div>
        <BotanicalDecor lang={learningLang} placement="hero" />
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold bg-vermilion px-3 py-1 rounded-full">
            <Brain className="w-3.5 h-3.5" />
            <span>
              {L(
                'بطاقات عربية + صوت تلقائي + تلميح خطوة بخطوة',
                'Sound Flashcards + Auto Audio + Stroke-by-Stroke Hints'
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">{L('اختبر نفسك', 'Self-Test')}</h1>
          <p className="text-sm text-washi/85 leading-relaxed">
            {L(
              g(
                'ستظهر لكِ بطاقات بالحرف بالعربي مع نطقه الصوتي تلقائياً لتكتبيه بقلمك من ذاكرتك، مع إمكانية طلب تلميح يُظهر لكِ خطاً واحداً في كل مرة عند الحاجة.',
                'ستظهر لك بطاقات بالحرف بالعربي مع نطقه الصوتي تلقائياً لتكتبه بقلمك من ذاكرتك، مع إمكانية طلب تلميح يُظهر لك خطاً واحداً في كل مرة عند الحاجة.'
              ),
              'You will see pronunciation flashcards with automatic native audio so you can write each character from memory, with optional one-stroke-at-a-time hints whenever needed.'
            )}
          </p>
        </div>
      </div>

      {/* Setup Card */}
      <div className="bg-white border border-washi-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
        <div className="space-y-3">
          <h2 className="font-bold text-navy text-base">
            {L(`1. ${g('اختاري', 'اختر')} مجموعة الحروف`, '1. Choose Character Set')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {scopes.map((s) => {
              const active = scope === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScope(s.id)}
                  className={`text-start p-4 rounded-2xl border transition space-y-1 ${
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
            <div className="text-xs font-bold text-navy">{L('2. عدد البطاقات', '2. Number of Cards')}</div>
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
                  {L(`${n} ${n === 15 ? 'بطاقة' : 'بطاقات'}`, `${n} cards`)}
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
              <span>
                {autoAudio
                  ? L('نطق تلقائي مفعل', 'Auto Audio On')
                  : L('نطق تلقائي متوقف', 'Auto Audio Off')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => startQuiz()}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>{L(g('ابدئي الاختبار الآن', 'ابدأ الاختبار الآن'), 'Start Self-Test')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
