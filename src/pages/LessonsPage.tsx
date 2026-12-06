import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Brain,
  Feather,
  ArrowRight,
  Award,
  TrendingUp,
  AlertTriangle,
  BarChart2,
  Lock,
  Infinity as InfinityIcon,
  RotateCcw,
} from 'lucide-react';
import {
  KANA_GROUPS,
  KANA_BY_CHAR,
  getGroupChars,
  type KanaScript,
} from '../data/kanaData';
import { WritingCanvas } from '../components/WritingCanvas';
import { speakJapanese } from '../lib/strokeEvaluator';
import { api, type CharacterProgressItem, type User } from '../lib/api';
import { useGender, adaptCurricularText } from '../lib/gender';

type StepperStage = 'trace' | 'memory' | 'free';

interface CharStepperState {
  stage: StepperStage;
  traceDone: number;
  memoryAttemptsUsed: number;
  memoryPassed: boolean;
  returningToLastTrace: boolean;
  freeCount: number;
}

const TRACE_PASS_SCORE = 90;
const MEMORY_MAX_ATTEMPTS = 3;
const MEMORY_PASS_SCORE = 65;

function createInitialStepper(): CharStepperState {
  return {
    stage: 'trace',
    traceDone: 0,
    memoryAttemptsUsed: 0,
    memoryPassed: false,
    returningToLastTrace: false,
    freeCount: 0,
  };
}

interface CharSessionStat {
  attempts: number;
  bestAccuracy: number;
  lastAccuracy: number;
  accuracySum: number;
  directionMistakes: number;
  retryMistakes: number;
  didMemory: boolean;
}

interface LessonsPageProps {
  user: User | null;
  progressMap: Map<string, CharacterProgressItem>;
  initialChar?: string | null;
  onPracticeSaved: (updatedUser?: User) => void;
  onGoToAuth: () => void;
}

export const LessonsPage: React.FC<LessonsPageProps> = ({
  user,
  progressMap,
  initialChar,
  onPracticeSaved,
  onGoToAuth,
}) => {
  const { gender, g } = useGender();
  const initialKana = initialChar ? KANA_BY_CHAR.get(initialChar) : null;
  const [selectedScript, setSelectedScript] = useState<KanaScript>(
    initialKana?.script ?? 'hiragana'
  );
  const [activeGroupId, setActiveGroupId] = useState<string | null>(
    initialKana?.groupId ?? null
  );
  const [activeCharIdx, setActiveCharIdx] = useState<number>(() => {
    if (!initialKana) return 0;
    const grp = KANA_GROUPS.find((g) => g.id === initialKana.groupId);
    return Math.max(0, grp?.chars.indexOf(initialKana.char) ?? 0);
  });
  const [traceTarget, setTraceTarget] = useState<5 | 7>(5);
  const [stepperByChar, setStepperByChar] = useState<Record<string, CharStepperState>>({});
  const [canvasResetSignal, setCanvasResetSignal] = useState(0);
  const [stepperNotice, setStepperNotice] = useState<{
    type: 'info' | 'success' | 'warn';
    text: string;
  } | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const [sessionStats, setSessionStats] = useState<Record<string, CharSessionStat>>({});
  const [resultsFocused, setResultsFocused] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);
  const [rewardBanner, setRewardBanner] = useState<{
    points: number;
    saved: boolean;
    accuracy: number;
    previousBest: number;
    bestAccuracy: number;
    improved: boolean;
    isFirstAttempt: boolean;
    newSeals: Array<{ title: string; kanji: string }>;
  } | null>(null);

  const clearPendingTransition = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTransition();
  }, []);

  const filteredGroups = useMemo(
    () => KANA_GROUPS.filter((g) => g.script === selectedScript),
    [selectedScript]
  );

  const activeGroupIndex = useMemo(
    () => KANA_GROUPS.findIndex((g) => g.id === activeGroupId),
    [activeGroupId]
  );

  const activeGroup = activeGroupIndex >= 0 ? KANA_GROUPS[activeGroupIndex] : null;
  const nextGroup =
    activeGroupIndex >= 0 && activeGroupIndex + 1 < KANA_GROUPS.length
      ? KANA_GROUPS[activeGroupIndex + 1]
      : null;

  const groupChars = useMemo(
    () => (activeGroup ? getGroupChars(activeGroup.id) : []),
    [activeGroup]
  );

  const currentKana = groupChars[activeCharIdx] ?? null;

  const currentStepper: CharStepperState = currentKana
    ? (stepperByChar[currentKana.char] ?? createInitialStepper())
    : createInitialStepper();

  const updateCurrentStepper = (
    charKey: string,
    updater: (prev: CharStepperState) => CharStepperState
  ) => {
    setStepperByChar((prev) => ({
      ...prev,
      [charKey]: updater(prev[charKey] ?? createInitialStepper()),
    }));
  };

  const switchCharacter = (nextIdx: number) => {
    clearPendingTransition();
    setActiveCharIdx(nextIdx);
    setRewardBanner(null);
    setStepperNotice(null);
  };

  const openGroup = (groupId: string, charIndex = 0) => {
    clearPendingTransition();
    const target = KANA_GROUPS.find((g) => g.id === groupId);
    if (target) setSelectedScript(target.script);
    setActiveGroupId(groupId);
    setActiveCharIdx(charIndex);
    setStepperByChar({});
    setStepperNotice(null);
    setSessionStats({});
    setResultsFocused(false);
    setRewardBanner(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeComplete = async (res: {
    accuracy: number;
    strokesCount: number;
    dataUrl: string;
    feedbackAr: string;
    directionMistakes?: number;
    retryMistakes?: number;
    strokeScores?: number[];
  }) => {
    if (!currentKana) return;
    const charKey = currentKana.char;
    const activeStage = (stepperByChar[charKey] ?? createInitialStepper()).stage;
    const prevBestLocal = Math.max(
      progressMap.get(charKey)?.bestAccuracy ?? 0,
      sessionStats[charKey]?.bestAccuracy ?? 0
    );

    setSessionStats((prev) => {
      const existing = prev[charKey] ?? {
        attempts: 0,
        bestAccuracy: 0,
        lastAccuracy: 0,
        accuracySum: 0,
        directionMistakes: 0,
        retryMistakes: 0,
        didMemory: false,
      };
      return {
        ...prev,
        [charKey]: {
          attempts: existing.attempts + 1,
          bestAccuracy: Math.max(existing.bestAccuracy, res.accuracy),
          lastAccuracy: res.accuracy,
          accuracySum: existing.accuracySum + res.accuracy,
          directionMistakes: existing.directionMistakes + (res.directionMistakes ?? 0),
          retryMistakes: existing.retryMistakes + (res.retryMistakes ?? 0),
          didMemory: existing.didMemory || activeStage === 'memory',
        },
      };
    });

    // Advance the 3-Stage Stepper state machine
    clearPendingTransition();
    const st = stepperByChar[charKey] ?? createInitialStepper();

    if (st.stage === 'trace') {
      if (res.accuracy < TRACE_PASS_SCORE) {
        setStepperNotice({
          type: 'warn',
          text: g(
            `دقتك ${res.accuracy}% — يجب تجاوز ${TRACE_PASS_SCORE}% للانتقال للخطوة التالية! أعيدي التتبع بدقة أكبر.`,
            `دقتك ${res.accuracy}% — يجب تجاوز ${TRACE_PASS_SCORE}% للانتقال للخطوة التالية! أعد التتبع بدقة أكبر.`
          ),
        });
        transitionTimerRef.current = window.setTimeout(() => {
          setCanvasResetSignal((s) => s + 1);
        }, 1200);
        return;
      }

      const nextTraceDone = Math.min(traceTarget, st.traceDone + 1);
      if (nextTraceDone < traceTarget) {
        updateCurrentStepper(charKey, (prev) => ({
          ...prev,
          traceDone: nextTraceDone,
        }));
        setStepperNotice({
          type: 'info',
          text: g(
            `ممتاز! أتممتِ المرة ${nextTraceDone} من ${traceTarget} — جاري تجهيز الورقة للتكرار التالي...`,
            `ممتاز! أتممت المرة ${nextTraceDone} من ${traceTarget} — جاري تجهيز الورقة للتكرار التالي...`
          ),
        });
        transitionTimerRef.current = window.setTimeout(() => {
          setCanvasResetSignal((s) => s + 1);
          setStepperNotice(null);
        }, 850);
      } else {
        updateCurrentStepper(charKey, (prev) => ({
          ...prev,
          traceDone: traceTarget,
          returningToLastTrace: false,
        }));
        setStepperNotice({
          type: 'success',
          text: st.returningToLastTrace
            ? g(
                'أحسنتِ في المراجعة السريعة! نعود الآن لاختبار الذاكرة بـ ٣ محاولات جديدة.',
                'أحسنت في المراجعة السريعة! نعود الآن لاختبار الذاكرة بـ ٣ محاولات جديدة.'
              )
            : g(
                `رائع! أتممتِ ${traceTarget} مرات تتبّع متتالية — ننتقل الآن إلى اختبار الذاكرة (٣ محاولات).`,
                `رائع! أتممت ${traceTarget} مرات تتبّع متتالية — ننتقل الآن إلى اختبار الذاكرة (٣ محاولات).`
              ),
        });
        transitionTimerRef.current = window.setTimeout(() => {
          updateCurrentStepper(charKey, (prev) => ({
            ...prev,
            stage: 'memory',
            memoryAttemptsUsed: 0,
            returningToLastTrace: false,
          }));
          setCanvasResetSignal((s) => s + 1);
          setStepperNotice(null);
          speakJapanese(charKey);
        }, 1250);
      }
    } else if (st.stage === 'memory') {
      if (res.accuracy >= MEMORY_PASS_SCORE) {
        updateCurrentStepper(charKey, (prev) => ({
          ...prev,
          memoryPassed: true,
        }));
        setStepperNotice({
          type: 'success',
          text: g(
            `أبدعتِ! نجحتِ في اختبار الذاكرة بدقة ${res.accuracy}% — فُتحت لكِ الآن مرحلة «الخط الحر» اللانهائي!`,
            `أبدعت! نجحت في اختبار الذاكرة بدقة ${res.accuracy}% — فُتحت لك الآن مرحلة «الخط الحر» اللانهائي!`
          ),
        });
        transitionTimerRef.current = window.setTimeout(() => {
          updateCurrentStepper(charKey, (prev) => ({
            ...prev,
            stage: 'free',
            memoryPassed: true,
          }));
          setCanvasResetSignal((s) => s + 1);
        }, 1450);
      } else {
        const nextUsed = st.memoryAttemptsUsed + 1;
        const remaining = MEMORY_MAX_ATTEMPTS - nextUsed;
        if (remaining > 0) {
          updateCurrentStepper(charKey, (prev) => ({
            ...prev,
            memoryAttemptsUsed: nextUsed,
          }));
          setStepperNotice({
            type: 'warn',
            text: g(
              `المحاولة ${nextUsed} من ${MEMORY_MAX_ATTEMPTS} (الدقة ${res.accuracy}%) — تبقّى لكِ ${
                remaining === 1 ? 'محاولة واحدة' : 'محاولتان'
              }. اضغطي «مسح» وحاولي بهدوء مرة أخرى.`,
              `المحاولة ${nextUsed} من ${MEMORY_MAX_ATTEMPTS} (الدقة ${res.accuracy}%) — تبقّى لك ${
                remaining === 1 ? 'محاولة واحدة' : 'محاولتان'
              }. اضغط «مسح» وحاول بهدوء مرة أخرى.`
            ),
          });
        } else {
          updateCurrentStepper(charKey, (prev) => ({
            ...prev,
            memoryAttemptsUsed: MEMORY_MAX_ATTEMPTS,
          }));
          setStepperNotice({
            type: 'warn',
            text: g(
              'استنفدتِ المحاولات الثلاث — لا بأس أبداً! سنعود للخطوة الأخيرة من «التتبع والتعلم» لمراجعة واحدة ثم نعود لاختبار الذاكرة.',
              'استنفدت المحاولات الثلاث — لا بأس أبداً! سنعود للخطوة الأخيرة من «التتبع والتعلم» لمراجعة واحدة ثم نعود لاختبار الذاكرة.'
            ),
          });
          transitionTimerRef.current = window.setTimeout(() => {
            updateCurrentStepper(charKey, (prev) => ({
              ...prev,
              stage: 'trace',
              traceDone: Math.max(0, traceTarget - 1),
              memoryAttemptsUsed: 0,
              returningToLastTrace: true,
            }));
            setCanvasResetSignal((s) => s + 1);
          }, 1850);
        }
      }
    } else if (st.stage === 'free') {
      updateCurrentStepper(charKey, (prev) => ({
        ...prev,
        freeCount: prev.freeCount + 1,
      }));
      setStepperNotice({
        type: 'success',
        text: g(
          `تم تقييم كتابتك في الخط الحر (الإجمالي: ${st.freeCount + 1}) — اكتبي بقدر ما تشائين!`,
          `تم تقييم كتابتك في الخط الحر (الإجمالي: ${st.freeCount + 1}) — اكتب بقدر ما تشاء!`
        ),
      });
    }

    try {
      const apiRes = await api.submitPractice({
        charId: currentKana.char,
        script: currentKana.script,
        mode: activeStage,
        accuracy: res.accuracy,
        strokesCount: res.strokesCount,
      });
      const resolvedPrevBest = apiRes.saved ? apiRes.previousBest : prevBestLocal;
      const resolvedBest = apiRes.saved
        ? apiRes.bestAccuracy
        : Math.max(prevBestLocal, res.accuracy);
      const resolvedImproved = apiRes.saved
        ? apiRes.improved
        : res.accuracy > prevBestLocal;

      setRewardBanner({
        points: apiRes.pointsEarned,
        saved: apiRes.saved,
        accuracy: res.accuracy,
        previousBest: resolvedPrevBest,
        bestAccuracy: resolvedBest,
        improved: resolvedImproved,
        isFirstAttempt: resolvedPrevBest === 0,
        newSeals: apiRes.newSeals ?? [],
      });
      onPracticeSaved(apiRes.user);
    } catch {
      // Non-blocking fallback for offline/guest personal-best banner
      setRewardBanner({
        points: 0,
        saved: false,
        accuracy: res.accuracy,
        previousBest: prevBestLocal,
        bestAccuracy: Math.max(prevBestLocal, res.accuracy),
        improved: res.accuracy > prevBestLocal,
        isFirstAttempt: prevBestLocal === 0,
        newSeals: [],
      });
    }
  };

  // ---------------- ACTIVE WRITING STUDIO VIEW ----------------
  if (activeGroup && currentKana) {
    const prog = progressMap.get(currentKana.char);
    const masteryPct = Math.max(
      prog?.bestAccuracy ?? 0,
      sessionStats[currentKana.char]?.bestAccuracy ?? 0
    );

    // Build per-character performance report combining current session + saved history
    const charReports = groupChars.map((k, idx) => {
      const saved = progressMap.get(k.char);
      const sess = sessionStats[k.char];
      const practiced = Boolean(sess || (saved && saved.attempts > 0));
      const accuracy = sess
        ? Math.round(sess.accuracySum / sess.attempts)
        : saved?.bestAccuracy ?? 0;
      const bestAccuracy = Math.max(sess?.bestAccuracy ?? 0, saved?.bestAccuracy ?? 0);
      const directionMistakes = sess?.directionMistakes ?? 0;
      const retryMistakes = sess?.retryMistakes ?? 0;
      const didMemory = Boolean(sess?.didMemory);
      const mastered = Boolean(saved?.mastered || (sess && sess.bestAccuracy >= 82));

      return {
        kana: k,
        index: idx,
        practiced,
        accuracy,
        bestAccuracy,
        directionMistakes,
        retryMistakes,
        didMemory,
        mastered,
      };
    });

    const practicedReports = charReports.filter((r) => r.practiced);
    const isLastChar = activeCharIdx >= groupChars.length - 1;
    const currentCharPracticed = Boolean(
      sessionStats[currentKana.char] || (prog && prog.attempts > 0)
    );
    const lessonCompleted =
      practicedReports.length >= groupChars.length || (isLastChar && currentCharPracticed);
    const showNextLessonBtn = isLastChar;

    const lessonAvgAccuracy =
      practicedReports.length > 0
        ? Math.round(
            practicedReports.reduce((sum, r) => sum + r.accuracy, 0) / practicedReports.length
          )
        : 0;

    const strongChars = practicedReports
      .filter((r) => r.accuracy >= 80 && r.directionMistakes === 0)
      .sort((a, b) => b.accuracy - a.accuracy);

    const weakChars = practicedReports
      .filter((r) => r.accuracy < 80 || r.directionMistakes > 0 || r.retryMistakes >= 2)
      .sort((a, b) => a.accuracy - b.accuracy);

    const unpracticedChars = charReports.filter((r) => !r.practiced);

    const totalDirMistakes = practicedReports.reduce((s, r) => s + r.directionMistakes, 0);
    const totalRetries = practicedReports.reduce((s, r) => s + r.retryMistakes, 0);
    const memoryTestedCount = practicedReports.filter((r) => r.didMemory).length;

    const strengthNotes: string[] = [];
    if (strongChars.length > 0) {
      strengthNotes.push(
        `أداء متقن في ${strongChars.map((r) => `${r.kana.char} (${r.accuracy}%)`).join('، ')}.`
      );
    }
    if (practicedReports.length >= 2 && totalDirMistakes === 0) {
      strengthNotes.push('التزام ممتاز باتجاه وترتيب الخطوط دون أي خط معكوس.');
    }
    if (lessonAvgAccuracy >= 84) {
      strengthNotes.push(`ثبات وتوازن عالٍ داخل مربع الكتابة بمتوسط دقة ${lessonAvgAccuracy}%.`);
    }
    if (memoryTestedCount > 0) {
      strengthNotes.push(
        g(
          `قدرة جيدة على الاسترجاع من الذاكرة (تدرّبتِ عليها في ${memoryTestedCount} ${
            memoryTestedCount === 1 ? 'حرف' : 'حروف'
          }).`,
          `قدرة جيدة على الاسترجاع من الذاكرة (تدرّبت عليها في ${memoryTestedCount} ${
            memoryTestedCount === 1 ? 'حرف' : 'حروف'
          }).`
        )
      );
    }

    const weaknessNotes: string[] = [];
    if (weakChars.length > 0) {
      weaknessNotes.push(
        `الحروف التي تحتاج إعادة تركيز: ${weakChars
          .map((r) => `${r.kana.char} (${r.accuracy}%)`)
          .join('، ')}.`
      );
    }
    if (totalDirMistakes > 0) {
      weaknessNotes.push(
        g(
          `انتبهي لاتجاه بدء الخطوط (${totalDirMistakes} ${
            totalDirMistakes === 1 ? 'محاولة باتجاه معكوس' : 'محاولات باتجاه معكوس'
          }) — ابدئي دائماً من النقطة الحمراء المرقّمة.`,
          `انتبه لاتجاه بدء الخطوط (${totalDirMistakes} ${
            totalDirMistakes === 1 ? 'محاولة باتجاه معكوس' : 'محاولات باتجاه معكوس'
          }) — ابدأ دائماً من النقطة الحمراء المرقّمة.`
        )
      );
    }
    if (totalRetries >= 3) {
      weaknessNotes.push(
        g(
          'بعض المنحنيات احتاجت أكثر من محاولة — شاهدي أنيميشن «حركة الخطوط» قبل التتبع ببطء.',
          'بعض المنحنيات احتاجت أكثر من محاولة — شاهد أنيميشن «حركة الخطوط» قبل التتبع ببطء.'
        )
      );
    }
    if (practicedReports.length > 0 && memoryTestedCount === 0) {
      weaknessNotes.push(
        g(
          'جرّبي الانتقال لوضع «اختبار الذاكرة» لقياس تثبيت الحروف بدون الخط الشفاف.',
          'جرّب الانتقال لوضع «اختبار الذاكرة» لقياس تثبيت الحروف بدون الخط الشفاف.'
        )
      );
    }
    if (unpracticedChars.length > 0) {
      weaknessNotes.push(
        g(
          `تبقّى ${unpracticedChars.length} ${
            unpracticedChars.length === 1 ? 'حرف لم تتمرني عليه بعد' : 'حروف لم تتمرني عليها بعد'
          }: ${unpracticedChars.map((r) => r.kana.char).join(' ')}.`,
          `تبقّى ${unpracticedChars.length} ${
            unpracticedChars.length === 1 ? 'حرف لم تتمرن عليه بعد' : 'حروف لم تتمرن عليها بعد'
          }: ${unpracticedChars.map((r) => r.kana.char).join(' ')}.`
        )
      );
    }

    return (
      <div className="space-y-5">
        {/* Top Studio Breadcrumb & Character Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-washi-border rounded-2xl p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveGroupId(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-washi text-navy text-sm font-medium hover:bg-washi-deep transition"
            >
              <ArrowRight className="w-4 h-4" />
              <span>كل الدروس</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-jp-serif text-vermilion font-bold text-sm">
                  {activeGroup.jpLabel}
                </span>
                <h2 className="font-bold text-navy text-base">{activeGroup.titleAr}</h2>
              </div>
              <p className="text-xs text-ink-muted">
                {adaptCurricularText(activeGroup.subtitleAr, gender)}
              </p>
            </div>
          </div>

          {/* Character pills for this group */}
          <div className="flex items-center gap-1.5">
            {groupChars.map((k, idx) => {
              const p = progressMap.get(k.char);
              const isCurrent = idx === activeCharIdx;
              const isMastered = Boolean(p?.mastered);
              return (
                <button
                  key={k.char}
                  type="button"
                  onClick={() => switchCharacter(idx)}
                  className={`relative w-11 h-11 rounded-xl font-jp-hand text-xl font-semibold border transition flex items-center justify-center ${
                    isCurrent
                      ? 'bg-navy text-white border-navy shadow-sm scale-105'
                      : isMastered
                        ? 'bg-vermilion-soft text-vermilion-dark border-vermilion/30'
                        : 'bg-washi/70 text-ink border-washi-border hover:bg-washi-deep'
                  }`}
                >
                  {k.char}
                  {isMastered && (
                    <span className="absolute -top-1 -left-1 w-3.5 h-3.5 rounded-full bg-vermilion text-white text-[9px] flex items-center justify-center">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column iPad Landscape Layout: Info & Guide | Apple Pencil Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Character Lesson Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-5">
              {/* Character Hero + Audio */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl bg-washi border border-washi-border flex items-center justify-center text-center px-2">
                    {currentStepper.stage === 'memory' ? (
                      <div className="space-y-1">
                        <Brain className="w-7 h-7 text-vermilion mx-auto" />
                        <span className="block text-[10px] font-bold text-navy leading-tight">
                          اختبار الذاكرة
                        </span>
                      </div>
                    ) : (
                      <span className="font-jp-hand text-6xl text-navy leading-none">
                        {currentKana.char}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-ink">{currentKana.arabic}</span>
                      <span className="text-lg font-medium text-vermilion uppercase tracking-wider">
                        {currentKana.romaji}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      عدد الخطوط: <strong className="text-navy">{currentKana.strokes.length}</strong> ·{' '}
                      {currentKana.script === 'hiragana' ? 'هيراغانا' : 'كاتاكانا'}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakJapanese(currentKana.char)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy text-white text-xs font-medium hover:bg-navy-light transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>استمع للنطق الياباني</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Personal Best Mastery Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted font-medium">
                    {g('أعلى درجة إتقان حققتِها لهذا الحرف', 'أعلى درجة إتقان حققتها لهذا الحرف')}
                  </span>
                  <span className="font-bold text-navy">{masteryPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-washi-deep overflow-hidden">
                  <div
                    className="h-full rounded-full bg-vermilion transition-all duration-500"
                    style={{ width: `${masteryPct}%` }}
                  />
                </div>
              </div>

              {/* Calm Calligraphic Guidance */}
              <div className="bg-washi/70 border border-washi-border rounded-2xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-navy flex items-center gap-1.5">
                  <Feather className="w-3.5 h-3.5 text-vermilion" />
                  <span>إرشاد الخط والتوازن</span>
                </div>
                <p className="text-sm text-ink leading-relaxed">
                  {adaptCurricularText(currentKana.tipAr, gender)}
                </p>
              </div>

              {/* Vocabulary Example */}
              <div className="flex items-center justify-between bg-navy/5 border border-navy/10 rounded-2xl px-4 py-3">
                <div>
                  <div className="text-[11px] text-ink-muted">مثال كلمة يابانية</div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="font-jp-serif text-xl font-bold text-navy">
                      {currentKana.example.jp}
                    </span>
                    <span className="text-xs text-ink-muted">({currentKana.example.romaji})</span>
                    <span className="text-sm font-semibold text-vermilion">
                      — {currentKana.example.ar}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(currentKana.example.jp)}
                  className="p-2 rounded-xl bg-white border border-washi-border text-navy hover:bg-navy hover:text-white transition"
                  title="استمع للكلمة"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Prev / Next Character OR View Results Buttons */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={activeCharIdx === 0}
                  onClick={() => switchCharacter(Math.max(0, activeCharIdx - 1))}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-washi-border text-sm font-medium text-navy disabled:opacity-35 hover:bg-washi transition"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>الحرف السابق</span>
                </button>
                {showNextLessonBtn ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResultsFocused(true);
                      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-bold transition shadow-xs ${
                      lessonCompleted
                        ? 'bg-vermilion hover:bg-vermilion-dark'
                        : 'bg-navy hover:bg-vermilion'
                    }`}
                  >
                    <span>عرض النتائج</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      switchCharacter(Math.min(groupChars.length - 1, activeCharIdx + 1))
                    }
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy text-white text-sm font-medium hover:bg-navy-light transition"
                  >
                    <span>الحرف التالي</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Personal Best Comparison & Points Toast */}
            {rewardBanner && (
              <div
                className={`rounded-2xl p-4 shadow-sm space-y-2 border ${
                  rewardBanner.improved
                    ? 'bg-navy text-white border-navy'
                    : 'bg-washi-deep/75 text-navy border-washi-border'
                }`}
              >
                {rewardBanner.improved ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <Sparkles className="w-4 h-4 text-vermilion shrink-0" />
                        <span>
                          {rewardBanner.isFirstAttempt
                            ? g(
                                `أول رقم مسجّل لهذا الحرف: ${rewardBanner.accuracy}%!`,
                                `أول رقم مسجّل لهذا الحرف: ${rewardBanner.accuracy}%!`
                              )
                            : g(
                                `رقم قياسي جديد! تحسّن خطك من ${rewardBanner.previousBest}% إلى ${rewardBanner.accuracy}% (+${
                                  rewardBanner.accuracy - rewardBanner.previousBest
                                }%)`,
                                `رقم قياسي جديد! تحسّن خطك من ${rewardBanner.previousBest}% إلى ${rewardBanner.accuracy}% (+${
                                  rewardBanner.accuracy - rewardBanner.previousBest
                                }%)`
                              )}
                        </span>
                      </div>
                      {rewardBanner.points > 0 && (
                        <span className="text-xs font-bold bg-vermilion text-white px-2.5 py-0.5 rounded-full shrink-0">
                          +{rewardBanner.points} نقطة
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-washi/80">
                      <span>
                        {rewardBanner.saved
                          ? 'ارتفع عدّاد إتقانك وتمت المساهمة في الأهداف الجماعية.'
                          : g(
                              'سجّلي دخولك لحفظ أرقامك القياسية في ملفك.',
                              'سجّل دخولك لحفظ أرقامك القياسية في ملفك.'
                            )}
                      </span>
                      {!rewardBanner.saved && (
                        <button
                          type="button"
                          onClick={onGoToAuth}
                          className="underline font-semibold text-white shrink-0"
                        >
                          دخول
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-navy">
                      <TrendingUp className="w-4 h-4 text-vermilion shrink-0" />
                      <span>
                        درجتك الآن {rewardBanner.accuracy}% · أعلى درجة{' '}
                        {g('حققتِها', 'حققتها')} كانت {rewardBanner.bestAccuracy}%
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {g(
                        `لم يرتفع عدّاد الإتقان هذه المرة لأنكِ سبق وحققتِ ${rewardBanner.bestAccuracy}% — جرّبي مرة أخرى لتتجاوزي رقمك القياسي وتحسّني خطك!`,
                        `لم يرتفع عدّاد الإتقان هذه المرة لأنك سبق وحققت ${rewardBanner.bestAccuracy}% — جرّب مرة أخرى لتتجاوز رقمك القياسي وتحسّن خطك!`
                      )}
                    </p>
                  </div>
                )}

                {rewardBanner.newSeals.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1.5 border-t border-white/15">
                    {rewardBanner.newSeals.map((s) => (
                      <div
                        key={s.title}
                        className="inline-flex items-center gap-1.5 bg-vermilion text-white text-xs px-2.5 py-1 rounded-lg font-medium"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>ختم جديد: {s.title} ({s.kanji})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right/Left Main Canvas Column with 3-Stage Learning Stepper */}
          <div className="lg:col-span-7 bg-washi-deep/45 border border-washi-border rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-4">
            {/* 3-Stage Stepper Header */}
            <div className="w-full bg-white border border-washi-border rounded-2xl p-3 shadow-xs space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {
                      id: 'trace' as const,
                      stepNum: '١',
                      label: 'التتبع والتعلم',
                      sub: `${Math.min(currentStepper.traceDone, traceTarget)} / ${traceTarget}`,
                      icon: BookOpen,
                      unlocked: true,
                      done: currentStepper.traceDone >= traceTarget && currentStepper.stage !== 'trace',
                    },
                    {
                      id: 'memory' as const,
                      stepNum: '٢',
                      label: 'اختبار الذاكرة',
                      sub: currentStepper.memoryPassed
                        ? 'ناجح ✓'
                        : `${MEMORY_MAX_ATTEMPTS - currentStepper.memoryAttemptsUsed} محاولات`,
                      icon: Brain,
                      unlocked:
                        currentStepper.traceDone >= traceTarget ||
                        currentStepper.stage === 'memory' ||
                        currentStepper.memoryPassed,
                      done: currentStepper.memoryPassed,
                    },
                    {
                      id: 'free' as const,
                      stepNum: '٣',
                      label: 'الخط الحر',
                      sub:
                        currentStepper.freeCount > 0
                          ? `∞ (${currentStepper.freeCount})`
                          : '∞ لا نهائي',
                      icon: Feather,
                      unlocked: currentStepper.memoryPassed || currentStepper.stage === 'free',
                      done: false,
                    },
                  ]
                ).map((step) => {
                  const Icon = step.icon;
                  const isActive = currentStepper.stage === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={!step.unlocked}
                      onClick={() => {
                        if (!step.unlocked) return;
                        clearPendingTransition();
                        setStepperNotice(null);
                        updateCurrentStepper(currentKana.char, (prev) => ({
                          ...prev,
                          stage: step.id,
                          traceDone:
                            step.id === 'trace' && prev.traceDone >= traceTarget
                              ? traceTarget - 1
                              : prev.traceDone,
                        }));
                        setCanvasResetSignal((s) => s + 1);
                        if (step.id === 'memory') speakJapanese(currentKana.char);
                      }}
                      className={`relative flex flex-col items-center justify-center gap-1 px-1.5 sm:px-2.5 py-2.5 rounded-xl border text-center transition ${
                        isActive
                          ? 'bg-navy text-white border-navy shadow-xs'
                          : step.done
                            ? 'bg-vermilion-soft/60 text-navy border-vermilion/30 hover:bg-vermilion-soft'
                            : step.unlocked
                              ? 'bg-washi/60 text-navy border-washi-border hover:bg-washi-deep'
                              : 'bg-washi/35 text-ink-muted/60 border-washi-border/70 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold leading-tight">
                        {!step.unlocked ? (
                          <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        ) : step.done && !isActive ? (
                          <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-vermilion shrink-0" />
                        ) : (
                          <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        )}
                        <span>
                          {step.stepNum}. {step.label}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className={`text-[10px] font-semibold ${
                          isActive ? 'text-washi/85' : 'text-ink-muted'
                        }`}
                      >
                        {step.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Stage Progress Sub-Bar */}
              {currentStepper.stage === 'trace' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-washi-border">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-navy">
                      {currentStepper.returningToLastTrace
                        ? 'مراجعة الخطوة الأخيرة قبل العودة لاختبار الذاكرة:'
                        : 'التكرار المتتالي:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: traceTarget }).map((_, idx) => {
                        const completed = idx < currentStepper.traceDone;
                        const activeDot = idx === currentStepper.traceDone;
                        return (
                          <span
                            key={idx}
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center transition ${
                              completed
                                ? 'bg-navy text-white'
                                : activeDot
                                  ? 'bg-vermilion text-white ring-2 ring-vermilion/30'
                                  : 'bg-washi text-ink-muted border border-washi-border'
                            }`}
                          >
                            {completed ? '✓' : idx + 1}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  {/* Choose 5 or 7 consecutive traces + 90% precision rule */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-vermilion-soft text-vermilion-dark border border-vermilion/25">
                      شرط الانتقال: ٩٠%+
                    </span>
                    <div className="inline-flex items-center bg-washi rounded-xl p-0.5 border border-washi-border text-[11px] font-bold">
                      {([5, 7] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            setTraceTarget(cnt);
                            updateCurrentStepper(currentKana.char, (prev) => ({
                              ...prev,
                              traceDone: Math.min(prev.traceDone, cnt - 1),
                            }));
                          }}
                          className={`px-2.5 py-1 rounded-lg transition ${
                            traceTarget === cnt
                              ? 'bg-navy text-white'
                              : 'text-ink-muted hover:text-navy'
                          }`}
                        >
                          {cnt === 5 ? '٥ مرات' : '٧ مرات'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStepper.stage === 'memory' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-washi-border">
                  <div className="text-xs sm:text-sm text-navy">
                    {g('اكتبي', 'اكتب')} حرف <strong>«{currentKana.arabic}» ({currentKana.romaji})</strong> من ذاكرتك بدون النظر للنموذج.
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-ink-muted">المحاولات:</span>
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: MEMORY_MAX_ATTEMPTS }).map((_, idx) => {
                        const used = idx < currentStepper.memoryAttemptsUsed;
                        const passed = currentStepper.memoryPassed && idx === currentStepper.memoryAttemptsUsed;
                        return (
                          <span
                            key={idx}
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border transition ${
                              passed
                                ? 'bg-navy text-white border-navy'
                                : used
                                  ? 'bg-vermilion-soft text-vermilion border-vermilion/40'
                                  : 'bg-washi text-navy border-navy/30'
                            }`}
                          >
                            {passed ? '✓' : used ? '✕' : idx + 1}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {currentStepper.stage === 'free' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-washi-border">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-navy">
                    <InfinityIcon className="w-4 h-4 text-vermilion" />
                    <span>
                      {g(
                        'مرحلة الخط الحر مفتوحة — تدرّبي بعدد لا نهائي من المرات!',
                        'مرحلة الخط الحر مفتوحة — تدرّب بعدد لا نهائي من المرات!'
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearPendingTransition();
                      setStepperNotice(null);
                      updateCurrentStepper(currentKana.char, () => createInitialStepper());
                      setCanvasResetSignal((s) => s + 1);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-muted hover:text-navy"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>إعادة المراحل</span>
                  </button>
                </div>
              )}
            </div>

            {/* Stepper Coaching / Transition Notice */}
            {stepperNotice && (
              <div
                className={`w-full max-w-[440px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold border flex items-center gap-2 ${
                  stepperNotice.type === 'success'
                    ? 'bg-navy text-white border-navy'
                    : stepperNotice.type === 'warn'
                      ? 'bg-vermilion-soft text-vermilion-dark border-vermilion/35'
                      : 'bg-white text-navy border-navy/20'
                }`}
              >
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    stepperNotice.type === 'success' ? 'text-vermilion' : 'text-vermilion'
                  }`}
                />
                <span>{stepperNotice.text}</span>
              </div>
            )}

            <WritingCanvas
              kana={currentKana}
              mode={currentStepper.stage}
              resetSignal={canvasResetSignal}
              guideOpacity={
                currentStepper.stage === 'trace'
                  ? Math.max(0.045, 0.11 - (currentStepper.traceDone / traceTarget) * 0.065)
                  : 0.08
              }
              onComplete={handlePracticeComplete}
            />
          </div>
        </div>

        {/* Lesson Performance Analytics: Strengths & Weaknesses */}
        <section
          ref={resultsRef}
          className={`bg-white border rounded-3xl p-5 sm:p-6 shadow-xs space-y-5 scroll-mt-20 transition ${
            resultsFocused
              ? 'border-vermilion/45 ring-2 ring-vermilion/20'
              : 'border-washi-border'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-washi-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-navy/10 text-navy flex items-center justify-center">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-navy text-base sm:text-lg">
                  نتائج الدرس: نقاط القوة ونقاط الضعف
                </h3>
                <p className="text-xs text-ink-muted">
                  {g(
                    'تتحدث تلقائياً مع كل حرف تكتبينه لمعرفة ما أتقنتيه وما يحتاج تمريناً إضافياً.',
                    'تتحدث تلقائياً مع كل حرف تكتبه لمعرفة ما أتقنته وما يحتاج تمريناً إضافياً.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-xl bg-washi border border-washi-border text-xs font-semibold text-navy">
                المكتمل:{' '}
                <span dir="ltr" className="font-bold">
                  {practicedReports.length} / {groupChars.length}
                </span>
              </div>
              <div className="px-3.5 py-1.5 rounded-xl bg-washi border border-washi-border text-xs font-semibold text-navy">
                متوسط الدقة: <span className="text-vermilion font-bold">{lessonAvgAccuracy}%</span>
              </div>
            </div>
          </div>

          {/* Per-character accuracy cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {charReports.map((r) => {
              const isStrong = r.practiced && r.accuracy >= 80 && r.directionMistakes === 0;
              const isWeak = r.practiced && !isStrong;
              return (
                <button
                  key={r.kana.char}
                  type="button"
                  onClick={() => {
                    switchCharacter(r.index);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`text-right p-3.5 rounded-2xl border transition hover:scale-[1.02] space-y-2 ${
                    isStrong
                      ? 'bg-navy/5 border-navy/25'
                      : isWeak
                        ? 'bg-vermilion-soft/50 border-vermilion/35'
                        : 'bg-washi/50 border-washi-border'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-jp-hand text-2xl font-bold text-navy leading-none">
                      {r.kana.char}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isStrong
                          ? 'bg-navy text-white'
                          : isWeak
                            ? 'bg-vermilion text-white'
                            : 'bg-white text-ink-muted border border-washi-border'
                      }`}
                    >
                      {r.practiced ? `${r.accuracy}%` : 'لم يبدأ'}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-washi-deep overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isStrong ? 'bg-navy' : isWeak ? 'bg-vermilion' : 'bg-transparent'
                      }`}
                      style={{ width: `${r.practiced ? r.accuracy : 0}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-ink-muted flex items-center justify-between">
                    <span>{r.kana.arabic}</span>
                    <span>
                      {isStrong
                        ? 'نقطة قوة'
                        : isWeak
                          ? 'يحتاج تمرين'
                          : g('اضغطي للتمرين', 'اضغط للتمرين')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Strengths vs Weaknesses 2-Column Diagnosis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="bg-navy/[0.04] border border-navy/15 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-navy font-bold text-sm">
                <TrendingUp className="w-4 h-4 text-navy" />
                <span>نقاط القوة في هذا الدرس</span>
              </div>
              {practicedReports.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {g(
                    'ابدئي بكتابة أول حرف بالقلم لتظهر لكِ نقاط قوتك وإتقانك هنا.',
                    'ابدأ بكتابة أول حرف بالقلم لتظهر لك نقاط قوتك وإتقانك هنا.'
                  )}
                </p>
              ) : strengthNotes.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {g(
                    'استمري بالتمرين الهادئ على الحروف وستظهر الحروف المتقنة (٨٠% فأعلى) هنا.',
                    'استمر بالتمرين الهادئ على الحروف وستظهر الحروف المتقنة (٨٠% فأعلى) هنا.'
                  )}
                </p>
              ) : (
                <ul className="space-y-2 text-xs sm:text-sm text-ink">
                  {strengthNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-navy shrink-0 mt-0.5" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Weaknesses / Focus Areas */}
            <div className="bg-vermilion-soft/45 border border-vermilion/25 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-vermilion-dark font-bold text-sm">
                <AlertTriangle className="w-4 h-4 text-vermilion" />
                <span>نقاط الضعف وما يحتاج تركيزاً</span>
              </div>
              {practicedReports.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {g(
                    'سيحلل التطبيق اتجاه خطوطك ودقتها تلقائياً ويقترح لكِ الحروف التي تستحق مراجعة إضافية.',
                    'سيحلل التطبيق اتجاه خطوطك ودقتها تلقائياً ويقترح لك الحروف التي تستحق مراجعة إضافية.'
                  )}
                </p>
              ) : weaknessNotes.length === 0 ? (
                <p className="text-xs text-navy font-medium leading-relaxed">
                  ما شاء الله! لا توجد نقاط ضعف واضحة في هذا الدرس — يمكنك الانتقال بثقة إلى الدرس التالي.
                </p>
              ) : (
                <div className="space-y-3">
                  <ul className="space-y-2 text-xs sm:text-sm text-ink">
                    {weaknessNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-vermilion shrink-0 mt-2" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                  {weakChars.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {weakChars.map((r) => (
                        <button
                          key={r.kana.char}
                          type="button"
                          onClick={() => {
                            setActiveCharIdx(r.index);
                            setRewardBanner(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-vermilion/30 text-xs font-bold text-vermilion-dark hover:bg-vermilion hover:text-white transition"
                        >
                          <span>إعادة تمرين</span>
                          <span className="font-jp-hand text-sm">{r.kana.char}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Next Lesson Action Bar after reviewing results */}
          <div className="pt-4 border-t border-washi-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-ink-muted">
              {nextGroup ? (
                <span>
                  الدرس القادم:{' '}
                  <strong className="text-navy">{nextGroup.titleAr}</strong>{' '}
                  <span className="font-jp-serif text-vermilion font-semibold">
                    ({nextGroup.jpLabel})
                  </span>
                </span>
              ) : (
                <span className="font-semibold text-navy">
                  {g(
                    'أتممتِ جميع دروس الهيراغانا والكاتاكانا الأساسية!',
                    'أتممت جميع دروس الهيراغانا والكاتاكانا الأساسية!'
                  )}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                if (nextGroup) {
                  openGroup(nextGroup.id, 0);
                } else {
                  setActiveGroupId(null);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-vermilion text-white text-sm font-bold hover:bg-vermilion-dark transition shadow-xs"
            >
              <span>{nextGroup ? 'الانتقال للدرس التالي' : 'العودة لكل الدروس'}</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ---------------- CURRICULUM OVERVIEW VIEW ----------------
  const masteredHiragana = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hiragana' && p.mastered
  ).length;
  const masteredKatakana = Array.from(progressMap.values()).filter(
    (p) => p.script === 'katakana' && p.mastered
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-8 font-jp-serif text-[140px] text-white/5 select-none pointer-events-none">
          書道
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-washi/80 bg-white/10 px-3 py-1 rounded-full">
              <Feather className="w-3.5 h-3.5 text-vermilion" />
              <span>منهج تدريجي هادئ لقلم الآيباد</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">دوجو الكتابة اليابانية</h1>
            <p className="text-sm text-washi/80 leading-relaxed">
              {g(
                'تعلّمي الحروف خطوة بخطوة بدون استعجال. اختاري مجموعة صغيرة، شاهدي حركة الخطوط، تتبّعيها بقلمك، ثم اختبري ذاكرتك.',
                'تعلّم الحروف خطوة بخطوة بدون استعجال. اختر مجموعة صغيرة، شاهد حركة الخطوط، تتبّعها بقلمك، ثم اختبر ذاكرتك.'
              )}
            </p>
          </div>

          {/* Script Switcher */}
          <div className="flex bg-navy-dark/70 border border-white/15 rounded-2xl p-1.5 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setSelectedScript('hiragana')}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                selectedScript === 'hiragana'
                  ? 'bg-washi text-navy shadow-sm'
                  : 'text-washi/75 hover:text-white'
              }`}
            >
              <span>الهيراغانا · ひらがな</span>
              <span className="text-[11px] opacity-75">{masteredHiragana} / ٤٦ متقن</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedScript('katakana')}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                selectedScript === 'katakana'
                  ? 'bg-washi text-navy shadow-sm'
                  : 'text-washi/75 hover:text-white'
              }`}
            >
              <span>الكاتاكانا · カタカナ</span>
              <span className="text-[11px] opacity-75">{masteredKatakana} / ٤٦ متقن</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGroups.map((group) => {
          const masteredInGroup = group.chars.filter((c) => progressMap.get(c)?.mastered).length;
          const pct = Math.round((masteredInGroup / group.chars.length) * 100);
          return (
            <div
              key={group.id}
              className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs hover:border-navy/35 transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-washi text-navy border border-washi-border">
                      الدرس {group.order}
                    </span>
                    <span className="font-jp-serif text-sm font-bold text-vermilion">
                      {group.jpLabel}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy mt-2">{group.titleAr}</h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {adaptCurricularText(group.subtitleAr, gender)}
                  </p>
                </div>
                {pct === 100 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-vermilion bg-vermilion-soft px-2.5 py-1 rounded-xl">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>مكتمل</span>
                  </span>
                )}
              </div>

              {/* Character Preview Tiles */}
              <div className="flex items-center gap-2">
                {group.chars.map((ch, idx) => {
                  const k = KANA_BY_CHAR.get(ch);
                  const prog = progressMap.get(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => openGroup(group.id, idx)}
                      className={`flex-1 py-2.5 rounded-2xl border text-center transition hover:scale-[1.03] ${
                        prog?.mastered
                          ? 'bg-vermilion-soft/70 border-vermilion/35 text-navy'
                          : prog && prog.attempts > 0
                            ? 'bg-navy/5 border-navy/25 text-navy'
                            : 'bg-washi/60 border-washi-border text-ink hover:bg-washi-deep'
                      }`}
                    >
                      <div className="font-jp-hand text-2xl leading-tight">{ch}</div>
                      <div className="text-[11px] text-ink-muted mt-0.5">{k?.arabic}</div>
                    </button>
                  );
                })}
              </div>

              {/* Progress + Start Button */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[11px] text-ink-muted">
                    <span>التقدم</span>
                    <span dir="ltr">
                      {masteredInGroup} / {group.chars.length}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-washi-deep overflow-hidden">
                    <div
                      className="h-full rounded-full bg-navy transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openGroup(group.id, 0)}
                  className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-vermilion transition shrink-0"
                >
                  {masteredInGroup > 0 ? 'مواصلة التمرين' : g('ابدئي الكتابة', 'ابدأ الكتابة')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
