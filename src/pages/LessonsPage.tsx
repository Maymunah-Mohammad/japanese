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
  RotateCcw,
  Eye,
} from 'lucide-react';
import {
  HIRAGANA_COUNT,
  KATAKANA_COUNT,
  getKanaVariantMeta,
  getScriptLanguage,
  getScriptSpeechLocale,
  type KanaScript,
  type KanaVariant,
  type LearningLang,
} from '../data/kanaData';
import {
  ALL_CURRICULUM_GROUPS,
  CHAR_BY_GLYPH,
  KOREAN_CONSONANTS_COUNT,
  KOREAN_VOWELS_COUNT,
  HANZI_COUNT,
} from '../data/curriculumRegistry';
import {
  SIMILAR_GROUP_BY_ID,
  SIMILAR_AS_KANA_GROUPS,
  getSimilarGroupsForLang,
} from '../data/similarKanaData';
import { WritingCanvas } from '../components/WritingCanvas';
import { LearningLangBar } from '../components/LearningLangBar';
import { BotanicalDecor } from '../components/BotanicalDecor';
import { speakText } from '../lib/strokeEvaluator';
import { api, type CharacterProgressItem, type User } from '../lib/api';
import { useGender, adaptCurricularText } from '../lib/gender';
import {
  useLang,
  localizeExampleMeaning,
  localizeGroupTitle,
  localizeGroupSubtitle,
  localizeKanaTip,
  localizeSealTitle,
  HANZI_ENGLISH_MEANINGS,
} from '../lib/i18n';
import { useLearningLang } from '../lib/learningLang';
import {
  CALLIGRAPHY_FONTS,
  getFontFamilyForScript,
  getStrokesForFont,
  readStoredCalligraphyFont,
  saveCalligraphyFont,
  type CalligraphyFontId,
} from '../lib/calligraphyFont';

type StepperStage = 'trace' | 'memory';

interface CharStepperState {
  stage: StepperStage;
  traceDone: number;
  memoryAttemptsUsed: number;
  memoryPassed: boolean;
  returningToLastTrace: boolean;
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
  const { lang, isEn, L } = useLang();
  const { learningLang, setLearningLang } = useLearningLang();

  type LessonTabId = KanaScript | 'similar';

  const defaultTabForLang = (course: LearningLang): LessonTabId =>
    course === 'ko' ? 'hangul_consonants' : course === 'zh' ? 'hanzi' : 'hiragana';

  const initialLessonState = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const groupParam = params.get('group');
    const charParam = initialChar ?? params.get('char');

    // If URL explicitly references a group (curriculum or similar-shape), restore it directly
    if (groupParam) {
      const simGrp = SIMILAR_AS_KANA_GROUPS.find((grpItem) => grpItem.id === groupParam);
      if (simGrp) {
        const idx = charParam ? Math.max(0, simGrp.chars.indexOf(charParam)) : 0;
        return {
          course: getScriptLanguage(simGrp.script),
          tab: 'similar' as LessonTabId,
          similarFilter: 'all' as 'all' | KanaScript,
          groupId: simGrp.id,
          charIdx: idx,
        };
      }
      const stdGrp = ALL_CURRICULUM_GROUPS.find((grpItem) => grpItem.id === groupParam);
      if (stdGrp) {
        const idx = charParam ? Math.max(0, stdGrp.chars.indexOf(charParam)) : 0;
        return {
          course: getScriptLanguage(stdGrp.script),
          tab: stdGrp.script as LessonTabId,
          similarFilter: 'all' as 'all' | KanaScript,
          groupId: stdGrp.id,
          charIdx: idx,
        };
      }
    }

    const glyphFromChar = charParam ? CHAR_BY_GLYPH.get(charParam) : null;
    if (glyphFromChar) {
      const grp = ALL_CURRICULUM_GROUPS.find((grpItem) => grpItem.id === glyphFromChar.groupId);
      return {
        course: getScriptLanguage(glyphFromChar.script),
        tab: glyphFromChar.script as LessonTabId,
        similarFilter: 'all' as 'all' | KanaScript,
        groupId: glyphFromChar.groupId,
        charIdx: Math.max(0, grp?.chars.indexOf(glyphFromChar.char) ?? 0),
      };
    }

    const courseParam = params.get('course');
    const resolvedCourse: LearningLang =
      courseParam === 'ko' || courseParam === 'zh' || courseParam === 'ja'
        ? courseParam
        : learningLang;

    const tabParam = params.get('tab');
    const filterParam = params.get('filter') as KanaScript | null;
    if (tabParam === 'similar') {
      return {
        course: resolvedCourse,
        tab: 'similar' as LessonTabId,
        similarFilter: (filterParam ?? 'all') as 'all' | KanaScript,
        groupId: null as string | null,
        charIdx: 0,
      };
    }

    const scriptParam = params.get('script') as KanaScript | null;
    if (
      scriptParam &&
      ['hiragana', 'katakana', 'hangul_consonants', 'hangul_vowels', 'hanzi'].includes(scriptParam)
    ) {
      return {
        course: getScriptLanguage(scriptParam),
        tab: scriptParam as LessonTabId,
        similarFilter: 'all' as 'all' | KanaScript,
        groupId: null as string | null,
        charIdx: 0,
      };
    }

    return {
      course: resolvedCourse,
      tab: defaultTabForLang(resolvedCourse),
      similarFilter: 'all' as 'all' | KanaScript,
      groupId: null as string | null,
      charIdx: 0,
    };
  }, [initialChar]);

  useEffect(() => {
    if (initialLessonState.course !== learningLang) {
      setLearningLang(initialLessonState.course);
    }
    // Only sync initial course on mount / initialChar change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLessonState.course]);

  const [selectedTab, setSelectedTab] = useState<LessonTabId>(initialLessonState.tab);
  const [similarFilter, setSimilarFilter] = useState<'all' | KanaScript>(
    initialLessonState.similarFilter
  );
  const [activeGroupId, setActiveGroupId] = useState<string | null>(initialLessonState.groupId);
  const [activeCharIdx, setActiveCharIdx] = useState<number>(initialLessonState.charIdx);
  const [highlightedGroupId, setHighlightedGroupId] = useState<string | null>(null);
  const prevGroupIdRef = useRef<string | null>(initialLessonState.groupId);

  const scrollPageToTop = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        document.documentElement.scrollTo?.({ top: 0, left: 0, behavior: 'smooth' });
      });
    });
  };

  /**
   * Scrolls smoothly to the next uncompleted lesson in the given tab (e.g. stops right at Lesson 5
   * when Lessons 1-4 are mastered), or scrolls to the top if on Lesson 1 or all lessons are mastered.
   */
  const scrollToNextLessonInTab = (tabId: LessonTabId) => {
    let targetId: string | null = null;
    if (tabId === 'similar') {
      const simList = getSimilarGroupsForLang(learningLang).filter((sg) =>
        similarFilter === 'all' ? true : sg.script === similarFilter
      );
      const nextIdx = simList.findIndex((sg) =>
        sg.items.some((item) => !progressMap.get(item.char)?.mastered)
      );
      if (nextIdx > 0) {
        targetId = simList[nextIdx].id;
      }
    } else {
      const grpList = ALL_CURRICULUM_GROUPS.filter((grp) => grp.script === tabId);
      const nextIdx = grpList.findIndex((grp) =>
        grp.chars.some((c) => !progressMap.get(c)?.mastered)
      );
      if (nextIdx > 0) {
        targetId = grpList[nextIdx].id;
      }
    }

    if (!targetId) {
      setHighlightedGroupId(null);
      scrollPageToTop();
      return;
    }

    const resolvedId = targetId;
    setHighlightedGroupId(resolvedId);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(`lesson-card-${resolvedId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        }
      });
    });
    window.setTimeout(() => {
      setHighlightedGroupId((curr) => (curr === resolvedId ? null : curr));
    }, 2200);
  };

  useEffect(() => {
    if (prevGroupIdRef.current !== activeGroupId) {
      prevGroupIdRef.current = activeGroupId;
      if (activeGroupId === null) {
        scrollToNextLessonInTab(selectedTab);
      } else {
        scrollPageToTop();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroupId]);

  const handleSwitchLearningLang = (nextCourse: LearningLang) => {
    setLearningLang(nextCourse);
    setSelectedTab(defaultTabForLang(nextCourse));
    setSimilarFilter('all');
    setActiveGroupId(null);
  };
  const traceTarget = 5;
  const [calligraphyFont, setCalligraphyFont] = useState<CalligraphyFontId>(() =>
    readStoredCalligraphyFont()
  );
  const handleSelectCalligraphyFont = (fontId: CalligraphyFontId) => {
    setCalligraphyFont(fontId);
    saveCalligraphyFont(fontId);
  };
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
    () =>
      selectedTab === 'similar'
        ? []
        : ALL_CURRICULUM_GROUPS.filter((grp) => grp.script === selectedTab),
    [selectedTab]
  );

  const langSimilarGroups = useMemo(
    () => getSimilarGroupsForLang(learningLang),
    [learningLang]
  );

  const filteredSimilarGroups = useMemo(
    () =>
      similarFilter === 'all'
        ? langSimilarGroups
        : langSimilarGroups.filter((sg) => sg.script === similarFilter),
    [similarFilter, langSimilarGroups]
  );

  const activeSimilarGroup = activeGroupId ? (SIMILAR_GROUP_BY_ID.get(activeGroupId) ?? null) : null;

  const activeGroupList = useMemo(() => {
    if (activeSimilarGroup) {
      const course = getScriptLanguage(activeSimilarGroup.script);
      return SIMILAR_AS_KANA_GROUPS.filter((g) => getScriptLanguage(g.script) === course);
    }
    const found = ALL_CURRICULUM_GROUPS.find((g) => g.id === activeGroupId);
    if (!found) return ALL_CURRICULUM_GROUPS;
    const course = getScriptLanguage(found.script);
    return ALL_CURRICULUM_GROUPS.filter((g) => getScriptLanguage(g.script) === course);
  }, [activeSimilarGroup, activeGroupId]);

  const activeGroupIndex = useMemo(
    () => activeGroupList.findIndex((grp) => grp.id === activeGroupId),
    [activeGroupList, activeGroupId]
  );

  const activeGroup = activeGroupIndex >= 0 ? activeGroupList[activeGroupIndex] : null;
  const nextGroup =
    activeGroupIndex >= 0 && activeGroupIndex + 1 < activeGroupList.length
      ? activeGroupList[activeGroupIndex + 1]
      : null;

  const groupChars = useMemo(
    () =>
      activeGroup
        ? activeGroup.chars.map((c) => CHAR_BY_GLYPH.get(c)!).filter(Boolean)
        : [],
    [activeGroup]
  );

  const currentKana = groupChars[activeCharIdx] ?? null;

  useEffect(() => {
    if (window.location.pathname !== '/lessons') return;
    const params = new URLSearchParams();
    if (activeGroupId && currentKana) {
      params.set('group', activeGroupId);
      params.set('char', currentKana.char);
    } else {
      if (learningLang !== 'ja') params.set('course', learningLang);
      if (selectedTab === 'similar') {
        params.set('tab', 'similar');
        if (similarFilter !== 'all') params.set('filter', similarFilter);
      } else if (selectedTab !== defaultTabForLang(learningLang)) {
        params.set('script', selectedTab);
      }
    }
    const query = params.toString();
    const nextUrl = query ? `/lessons?${query}` : '/lessons';
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, [learningLang, selectedTab, similarFilter, activeGroupId, currentKana]);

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
    const sim = SIMILAR_GROUP_BY_ID.get(groupId);
    if (sim) {
      setLearningLang(getScriptLanguage(sim.script));
      setSelectedTab('similar');
    } else {
      const target = ALL_CURRICULUM_GROUPS.find((grp) => grp.id === groupId);
      if (target) {
        setLearningLang(getScriptLanguage(target.script));
        setSelectedTab(target.script);
      }
    }
    setActiveGroupId(groupId);
    setActiveCharIdx(charIndex);
    setStepperByChar({});
    setStepperNotice(null);
    setSessionStats({});
    setResultsFocused(false);
    setRewardBanner(null);
    scrollPageToTop();
  };

  /** Restarts only the local trace/memory stepper for the current character without erasing any saved progress */
  const replayCurrentCharacter = () => {
    if (!currentKana) return;
    clearPendingTransition();
    updateCurrentStepper(currentKana.char, () => createInitialStepper());
    setSessionStats((prev) => {
      const existing = prev[currentKana.char];
      if (!existing) return prev;
      return {
        ...prev,
        [currentKana.char]: {
          ...existing,
          directionMistakes: 0,
          retryMistakes: 0,
        },
      };
    });
    setCanvasResetSignal((s) => s + 1);
    setStepperNotice({
      type: 'info',
      text: L(
        g(
          `بدأتِ جولة جديدة لحرف ${currentKana.char} — بياناتكِ المحفوظة باقية كما هي وتتحدّث عند تحقيق دقة أعلى.`,
          `بدأت جولة جديدة لحرف ${currentKana.char} — بياناتك المحفوظة باقية كما هي وتتحدّث عند تحقيق دقة أعلى.`
        ),
        `Started a fresh round for ${currentKana.char} — your saved progress stays intact and updates on higher accuracy.`
      ),
    });
  };

  /** Restarts the entire current lesson's trace/memory rounds from character #1 without erasing any saved data */
  const replayCurrentLesson = () => {
    clearPendingTransition();
    setStepperByChar({});
    setSessionStats((prev) => {
      const next: Record<string, CharSessionStat> = {};
      for (const [k, stat] of Object.entries(prev)) {
        next[k] = { ...stat, directionMistakes: 0, retryMistakes: 0 };
      }
      return next;
    });
    setActiveCharIdx(0);
    setResultsFocused(false);
    setRewardBanner(null);
    setCanvasResetSignal((s) => s + 1);
    setStepperNotice({
      type: 'info',
      text: L(
        g(
          'تمت إعادة الدرس من الحرف الأول — تقدّمكِ ونقاطكِ المحفوظة باقية كما هي وتتحدّث تلقائياً.',
          'تمت إعادة الدرس من الحرف الأول — تقدّمك ونقاطك المحفوظة باقية كما هي وتتحدّث تلقائياً.'
        ),
        'Lesson restarted from the first character — all your saved progress and points remain intact and update automatically.'
      ),
    });
    scrollPageToTop();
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
      const latestDirMistakes = res.directionMistakes ?? 0;
      const latestRetryMistakes = res.retryMistakes ?? 0;
      const cleanImprovement =
        res.accuracy >= 80 && latestDirMistakes === 0 && latestRetryMistakes <= 1;

      return {
        ...prev,
        [charKey]: {
          attempts: existing.attempts + 1,
          bestAccuracy: Math.max(existing.bestAccuracy, res.accuracy),
          lastAccuracy: res.accuracy,
          accuracySum: existing.accuracySum + res.accuracy,
          // Forgive earlier session mistakes once the learner demonstrates clean accuracy
          directionMistakes: cleanImprovement ? 0 : latestDirMistakes,
          retryMistakes: cleanImprovement ? 0 : latestRetryMistakes,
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
          text: L(
            g(
              `دقتك ${res.accuracy}% — يجب تجاوز ${TRACE_PASS_SCORE}% للانتقال للخطوة التالية! أعيدي التتبع بدقة أكبر.`,
              `دقتك ${res.accuracy}% — يجب تجاوز ${TRACE_PASS_SCORE}% للانتقال للخطوة التالية! أعد التتبع بدقة أكبر.`
            ),
            `Accuracy ${res.accuracy}% — reach ${TRACE_PASS_SCORE}%+ to advance! Try tracing again carefully.`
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
          text: L(
            g(
              `ممتاز! أتممتِ المرة ${nextTraceDone} من ${traceTarget} — جاري تجهيز الورقة للتكرار التالي...`,
              `ممتاز! أتممت المرة ${nextTraceDone} من ${traceTarget} — جاري تجهيز الورقة للتكرار التالي...`
            ),
            `Great! Completed ${nextTraceDone} of ${traceTarget} — preparing the next sheet...`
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
            ? L(
                g(
                  'أحسنتِ في المراجعة السريعة! نعود الآن لاختبار الذاكرة بـ 3 محاولات جديدة.',
                  'أحسنت في المراجعة السريعة! نعود الآن لاختبار الذاكرة بـ 3 محاولات جديدة.'
                ),
                'Great quick review! Returning to Memory Test with 3 fresh attempts.'
              )
            : L(
                g(
                  `رائع! أتممتِ ${traceTarget} مرات تتبّع متتالية — ننتقل الآن إلى اختبار الذاكرة (3 محاولات).`,
                  `رائع! أتممت ${traceTarget} مرات تتبّع متتالية — ننتقل الآن إلى اختبار الذاكرة (3 محاولات).`
                ),
                `Awesome! Completed ${traceTarget} consecutive traces — moving to Memory Test (3 attempts).`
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
          speakText(charKey, getScriptSpeechLocale(currentKana.script));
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
          text: L(
            g(
              `أبدعتِ! نجحتِ في اختبار الذاكرة بدقة ${res.accuracy}% وأتممتِ هذا الحرف بنجاح — يمكنكِ الانتقال للحرف التالي أو إعادة التمرين.`,
              `أبدعت! نجحت في اختبار الذاكرة بدقة ${res.accuracy}% وأتممت هذا الحرف بنجاح — يمكنك الانتقال للحرف التالي أو إعادة التمرين.`
            ),
            `Wonderful! You passed Memory Test with ${res.accuracy}% accuracy — continue to the next character or practice again.`
          ),
        });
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
            text: L(
              g(
                `المحاولة ${nextUsed} من ${MEMORY_MAX_ATTEMPTS} (الدقة ${res.accuracy}%) — تبقّى لكِ ${
                  remaining === 1 ? 'محاولة واحدة' : 'محاولتان'
                }. اضغطي «مسح» وحاولي بهدوء مرة أخرى.`,
                `المحاولة ${nextUsed} من ${MEMORY_MAX_ATTEMPTS} (الدقة ${res.accuracy}%) — تبقّى لك ${
                  remaining === 1 ? 'محاولة واحدة' : 'محاولتان'
                }. اضغط «مسح» وحاول بهدوء مرة أخرى.`
              ),
              `Attempt ${nextUsed} of ${MEMORY_MAX_ATTEMPTS} (${res.accuracy}%) — ${remaining} ${
                remaining === 1 ? 'attempt' : 'attempts'
              } left. Tap Clear and try calmly again.`
            ),
          });
        } else {
          updateCurrentStepper(charKey, (prev) => ({
            ...prev,
            memoryAttemptsUsed: MEMORY_MAX_ATTEMPTS,
          }));
          setStepperNotice({
            type: 'warn',
            text: L(
              g(
                'استنفدتِ المحاولات الثلاث — لا بأس أبداً! سنعود للخطوة الأخيرة من «التتبع والتعلم» لمراجعة واحدة ثم نعود لاختبار الذاكرة.',
                'استنفدت المحاولات الثلاث — لا بأس أبداً! سنعود للخطوة الأخيرة من «التتبع والتعلم» لمراجعة واحدة ثم نعود لاختبار الذاكرة.'
              ),
              'All 3 attempts used — no worries! Stepping back for 1 quick guided trace before retrying Memory Test.'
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
      const bestAccuracy = Math.max(sess?.bestAccuracy ?? 0, saved?.bestAccuracy ?? 0);
      // Show genuine best achieved accuracy so any improvement immediately reflects upward
      const accuracy = bestAccuracy;
      const directionMistakes = sess?.directionMistakes ?? 0;
      const retryMistakes = sess?.retryMistakes ?? 0;
      const didMemory = Boolean(sess?.didMemory);
      const mastered = Boolean(saved?.mastered || bestAccuracy >= 85);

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
        L(
          `أداء متقن في ${strongChars.map((r) => `${r.kana.char} (${r.accuracy}%)`).join('، ')}.`,
          `Strong mastery in ${strongChars.map((r) => `${r.kana.char} (${r.accuracy}%)`).join(', ')}.`
        )
      );
    }
    if (practicedReports.length >= 2 && totalDirMistakes === 0) {
      strengthNotes.push(
        L(
          'التزام ممتاز باتجاه وترتيب الخطوط دون أي خط معكوس.',
          'Excellent adherence to stroke order and direction with zero reversed strokes.'
        )
      );
    }
    if (lessonAvgAccuracy >= 84) {
      strengthNotes.push(
        L(
          `ثبات وتوازن عالٍ داخل مربع الكتابة بمتوسط دقة ${lessonAvgAccuracy}%.`,
          `Steady balance inside the practice grid with ${lessonAvgAccuracy}% average accuracy.`
        )
      );
    }
    if (memoryTestedCount > 0) {
      strengthNotes.push(
        L(
          g(
            `قدرة جيدة على الاسترجاع من الذاكرة (تدرّبتِ عليها في ${memoryTestedCount} ${
              memoryTestedCount === 1 ? 'حرف' : 'حروف'
            }).`,
            `قدرة جيدة على الاسترجاع من الذاكرة (تدرّبت عليها في ${memoryTestedCount} ${
              memoryTestedCount === 1 ? 'حرف' : 'حروف'
            }).`
          ),
          `Solid memory recall practiced across ${memoryTestedCount} ${
            memoryTestedCount === 1 ? 'character' : 'characters'
          }.`
        )
      );
    }

    const weaknessNotes: string[] = [];
    if (weakChars.length > 0) {
      weaknessNotes.push(
        L(
          `الحروف التي تحتاج إعادة تركيز: ${weakChars
            .map((r) => `${r.kana.char} (${r.accuracy}%)`)
            .join('، ')}.`,
          `Characters needing extra focus: ${weakChars
            .map((r) => `${r.kana.char} (${r.accuracy}%)`)
            .join(', ')}.`
        )
      );
    }
    if (totalDirMistakes > 0) {
      weaknessNotes.push(
        L(
          g(
            `انتبهي لاتجاه بدء الخطوط (${totalDirMistakes} ${
              totalDirMistakes === 1 ? 'محاولة باتجاه معكوس' : 'محاولات باتجاه معكوس'
            }) — ابدئي دائماً من النقطة الحمراء المرقّمة.`,
            `انتبه لاتجاه بدء الخطوط (${totalDirMistakes} ${
              totalDirMistakes === 1 ? 'محاولة باتجاه معكوس' : 'محاولات باتجاه معكوس'
            }) — ابدأ دائماً من النقطة الحمراء المرقّمة.`
          ),
          `Watch stroke direction (${totalDirMistakes} reversed ${
            totalDirMistakes === 1 ? 'attempt' : 'attempts'
          }) — always begin at the numbered red dot.`
        )
      );
    }
    if (totalRetries >= 3) {
      weaknessNotes.push(
        L(
          g(
            'بعض المنحنيات احتاجت أكثر من محاولة — شاهدي أنيميشن «حركة الخطوط» قبل التتبع ببطء.',
            'بعض المنحنيات احتاجت أكثر من محاولة — شاهد أنيميشن «حركة الخطوط» قبل التتبع ببطء.'
          ),
          'Some curves took extra retries — play the "Stroke Order" animation before tracing slowly.'
        )
      );
    }
    if (practicedReports.length > 0 && memoryTestedCount === 0) {
      weaknessNotes.push(
        L(
          g(
            'جرّبي الضغط على «إخفاء الدليل» أسفل اللوحة أو الانتقال لوضع «غيبي» لقياس تثبيت الحرف بدون النموذج الشفاف.',
            'جرّب الضغط على «إخفاء الدليل» أسفل اللوحة أو الانتقال لوضع «غيبي» لقياس تثبيت الحرف بدون النموذج الشفاف.'
          ),
          'Try tapping "Hide Guide" below the canvas or switching to "Test" mode to verify recall without the faded guide.'
        )
      );
    }
    if (unpracticedChars.length > 0) {
      weaknessNotes.push(
        L(
          g(
            `تبقّى ${unpracticedChars.length} ${
              unpracticedChars.length === 1 ? 'حرف لم تتمرني عليه بعد' : 'حروف لم تتمرني عليها بعد'
            }: ${unpracticedChars.map((r) => r.kana.char).join(' ')}.`,
            `تبقّى ${unpracticedChars.length} ${
              unpracticedChars.length === 1 ? 'حرف لم تتمرن عليه بعد' : 'حروف لم تتمرن عليها بعد'
            }: ${unpracticedChars.map((r) => r.kana.char).join(' ')}.`
          ),
          `${unpracticedChars.length} unpracticed ${
            unpracticedChars.length === 1 ? 'character' : 'characters'
          } remaining: ${unpracticedChars.map((r) => r.kana.char).join(' ')}.`
        )
      );
    }

    return (
      <div className="space-y-3.5">
        {/* Top Studio Breadcrumb & Character Selector (compact for zero-scroll writing) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white border border-washi-border rounded-2xl px-3.5 py-2.5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveGroupId(null)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-washi text-navy text-xs sm:text-sm font-medium hover:bg-washi-deep transition"
            >
              <ArrowRight className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
              <span>{L('كل الدروس', 'All Lessons')}</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-jp-serif text-vermilion font-bold text-sm">
                  {activeGroup.jpLabel}
                </span>
                <h2 className="font-bold text-navy text-sm sm:text-base leading-tight">
                  {activeSimilarGroup
                    ? L(activeGroup.titleAr, `Compare: ${activeSimilarGroup.items.map((i) => i.char).join(' · ')}`)
                    : localizeGroupTitle(activeGroup, lang)}
                </h2>
              </div>
              <p className="text-[11px] text-ink-muted hidden sm:block">
                {activeSimilarGroup
                  ? L(activeSimilarGroup.titleAr, activeSimilarGroup.titleEn)
                  : isEn
                    ? localizeGroupSubtitle(activeGroup, lang)
                    : adaptCurricularText(activeGroup.subtitleAr, gender)}
              </p>
            </div>
          </div>

          {/* Character pills for this group */}
          <div className="flex flex-wrap items-center gap-1.5">
            {groupChars.map((k, idx) => {
              const p = progressMap.get(k.char);
              const isCurrent = idx === activeCharIdx;
              const isMastered = Boolean(p?.mastered);
              const vMeta = getKanaVariantMeta(k.variant, lang);
              return (
                <button
                  key={k.char}
                  type="button"
                  onClick={() => switchCharacter(idx)}
                  title={`${k.char} (${isEn ? k.romaji : k.arabic}) — ${vMeta.fullLabel}`}
                  className={`relative w-10 h-10 rounded-xl font-jp-hand text-lg font-semibold border transition flex items-center justify-center ${
                    isCurrent
                      ? 'bg-navy text-white border-navy shadow-sm scale-105'
                      : isMastered
                        ? 'bg-vermilion-soft text-vermilion-dark border-vermilion/30'
                        : k.variant !== 'basic'
                          ? 'bg-white text-ink border-vermilion/30 hover:bg-vermilion-soft/40'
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

        {/* Visual Distinction Guide when practicing a Similar-Shape Group */}
        {activeSimilarGroup && (
          <div className="bg-white border border-vermilion/25 rounded-2xl p-4 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-vermilion">
                <Eye className="w-4 h-4" />
                <span>
                  {L(
                    `قاعدة التمييز البصري (${
                      activeSimilarGroup.script === 'hiragana'
                        ? 'هيراغانا'
                        : activeSimilarGroup.script === 'katakana'
                          ? 'كاتاكانا'
                          : activeSimilarGroup.script === 'hanzi'
                            ? 'صيني · هانزي'
                            : 'كوري · هانغل'
                    })`,
                    `Visual Distinction Rule (${
                      activeSimilarGroup.script === 'hiragana'
                        ? 'Hiragana'
                        : activeSimilarGroup.script === 'katakana'
                          ? 'Katakana'
                          : activeSimilarGroup.script === 'hanzi'
                            ? 'Chinese Hanzi'
                            : 'Korean Hangul'
                    })`
                  )}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeSimilarGroup.items.map((item) => {
                  const k = CHAR_BY_GLYPH.get(item.char);
                  const isCurrent = currentKana.char === item.char;
                  return (
                    <span
                      key={item.char}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] border ${
                        isCurrent
                          ? 'bg-navy text-white border-navy font-bold'
                          : 'bg-washi/70 text-ink border-washi-border'
                      }`}
                    >
                      <span className="font-jp-hand text-sm">{item.char}</span>
                      <span>({isEn ? k?.romaji : k?.arabic})</span>
                      <span className={isCurrent ? 'text-washi/80' : 'text-ink-muted'}>
                        · {L(item.markerAr, item.markerEn)}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
            <p className="text-xs text-ink leading-relaxed">
              {isEn
                ? activeSimilarGroup.diffTipEn
                : adaptCurricularText(activeSimilarGroup.diffTipAr, gender)}
            </p>
          </div>
        )}

        {/* Main 2-Column iPad Landscape Layout: Info & Guide | Apple Pencil Canvas + Vertical Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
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
                          {L('اختبار الذاكرة', 'Memory Test')}
                        </span>
                      </div>
                    ) : (
                      <span
                        className="text-6xl text-navy leading-none"
                        style={{
                          fontFamily: getFontFamilyForScript(calligraphyFont, currentKana.script),
                        }}
                      >
                        {currentKana.char}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          getKanaVariantMeta(currentKana.variant, lang).pillClass
                        }`}
                      >
                        {getKanaVariantMeta(currentKana.variant, lang).fullLabel}
                      </span>
                      {currentKana.baseChar && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-washi text-ink-muted border border-washi-border">
                          <span>{L('من', 'from')}</span>
                          <span className="font-jp-hand text-navy font-bold">{currentKana.baseChar}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      {isEn ? (
                        currentKana.script === 'hanzi' ? (
                          <>
                            <span className="text-2xl sm:text-3xl font-bold text-ink">
                              {HANZI_ENGLISH_MEANINGS[currentKana.char] ?? currentKana.romaji}
                            </span>
                            <span className="text-base font-semibold text-vermilion">
                              {currentKana.romaji}
                            </span>
                          </>
                        ) : (
                          <span className="text-3xl font-bold text-ink uppercase tracking-wider">
                            {currentKana.romaji}
                          </span>
                        )
                      ) : (
                        <>
                          <span className="text-2xl sm:text-3xl font-bold text-ink">
                            {currentKana.arabic}
                          </span>
                          <span className="text-lg font-medium text-vermilion tracking-wider">
                            {currentKana.romaji}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      {L('عدد الخطوط:', 'Strokes:')}{' '}
                      <strong className="text-navy">
                        {getStrokesForFont(currentKana, calligraphyFont).length}
                      </strong>{' '}
                      ·{' '}
                      {currentKana.script === 'hiragana'
                        ? L('هيراغانا', 'Hiragana')
                        : currentKana.script === 'katakana'
                          ? L('كاتاكانا', 'Katakana')
                          : currentKana.script === 'hangul_consonants'
                            ? L('هانغل · سواكن', 'Hangul · Consonant')
                            : currentKana.script === 'hangul_vowels'
                              ? L('هانغل · علة', 'Hangul · Vowel')
                              : L('هانزي · HSK 1', 'Hanzi · HSK 1')}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(currentKana.char, getScriptSpeechLocale(currentKana.script))
                      }
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy text-white text-xs font-medium hover:bg-navy-light transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>
                        {currentKana.script === 'hanzi'
                          ? L('استمع للنطق الصيني', 'Listen (Chinese)')
                          : currentKana.script === 'hangul_consonants' ||
                              currentKana.script === 'hangul_vowels'
                            ? L('استمع للنطق الكوري', 'Listen (Korean)')
                            : L('استمع للنطق الياباني', 'Listen (Japanese)')}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Personal Best Mastery Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted font-medium">
                    {L(
                      g('أعلى درجة إتقان حققتِها لهذا الحرف', 'أعلى درجة إتقان حققتها لهذا الحرف'),
                      'Personal Best Mastery'
                    )}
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
                  <span>{L('إرشاد الخط والتوازن', 'Stroke & Balance Tip')}</span>
                </div>
                <p className="text-sm text-ink leading-relaxed">
                  {isEn
                    ? localizeKanaTip(currentKana, lang)
                    : adaptCurricularText(currentKana.tipAr, gender)}
                </p>
              </div>

              {/* Vocabulary Example */}
              <div className="flex items-center justify-between bg-navy/5 border border-navy/10 rounded-2xl px-4 py-3">
                <div>
                  <div className="text-[11px] text-ink-muted">
                    {currentKana.script === 'hanzi'
                      ? L('مثال كلمة صينية', 'Chinese Word Example')
                      : currentKana.script === 'hangul_consonants' ||
                          currentKana.script === 'hangul_vowels'
                        ? L('مثال كلمة كورية', 'Korean Word Example')
                        : L('مثال كلمة يابانية', 'Japanese Word Example')}
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                    <span className="font-jp-serif text-xl font-bold text-navy">
                      {currentKana.example.jp}
                    </span>
                    <span className="text-xs text-ink-muted">({currentKana.example.romaji})</span>
                    <span className="text-sm font-semibold text-vermilion">
                      — {localizeExampleMeaning(currentKana.example.ar, lang)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakText(currentKana.example.jp, getScriptSpeechLocale(currentKana.script))
                  }
                  className="p-2 rounded-xl bg-white border border-washi-border text-navy hover:bg-navy hover:text-white transition"
                  title={L('استمع للكلمة', 'Listen to word')}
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
                  <ChevronRight className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
                  <span>{L('الحرف السابق', 'Previous')}</span>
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
                    <span>{L('عرض النتائج', 'View Results')}</span>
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
                    <span>{L('الحرف التالي', 'Next Character')}</span>
                    <ChevronLeft className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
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
                            ? L(
                                `أول رقم مسجّل لهذا الحرف: ${rewardBanner.accuracy}%!`,
                                `First score recorded for this kana: ${rewardBanner.accuracy}%!`
                              )
                            : L(
                                `رقم قياسي جديد! تحسّن خطك من ${rewardBanner.previousBest}% إلى ${rewardBanner.accuracy}% (+${
                                  rewardBanner.accuracy - rewardBanner.previousBest
                                }%)`,
                                `New personal best! Improved from ${rewardBanner.previousBest}% to ${rewardBanner.accuracy}% (+${
                                  rewardBanner.accuracy - rewardBanner.previousBest
                                }%)`
                              )}
                        </span>
                      </div>
                      {rewardBanner.points > 0 && (
                        <span className="text-xs font-bold bg-vermilion text-white px-2.5 py-0.5 rounded-full shrink-0">
                          +{rewardBanner.points} {L('نقطة', 'pts')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-washi/80">
                      <span>
                        {rewardBanner.saved
                          ? L(
                              'ارتفع عدّاد إتقانك وتمت المساهمة في الأهداف الجماعية.',
                              'Your mastery increased and contributed to community goals.'
                            )
                          : L(
                              g(
                                'سجّلي دخولك لحفظ أرقامك القياسية في ملفك.',
                                'سجّل دخولك لحفظ أرقامك القياسية في ملفك.'
                              ),
                              'Sign in to save your personal bests to your profile.'
                            )}
                      </span>
                      {!rewardBanner.saved && (
                        <button
                          type="button"
                          onClick={onGoToAuth}
                          className="underline font-semibold text-white shrink-0"
                        >
                          {L('دخول', 'Sign in')}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-navy">
                      <TrendingUp className="w-4 h-4 text-vermilion shrink-0" />
                      <span>
                        {L(
                          `درجتك الآن ${rewardBanner.accuracy}% · أعلى درجة ${g('حققتِها', 'حققتها')} كانت ${rewardBanner.bestAccuracy}%`,
                          `This attempt: ${rewardBanner.accuracy}% · Your personal best is ${rewardBanner.bestAccuracy}%`
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {L(
                        g(
                          `لم يرتفع عدّاد الإتقان هذه المرة لأنكِ سبق وحققتِ ${rewardBanner.bestAccuracy}% — جرّبي مرة أخرى لتتجاوزي رقمك القياسي وتحسّني خطك!`,
                          `لم يرتفع عدّاد الإتقان هذه المرة لأنك سبق وحققت ${rewardBanner.bestAccuracy}% — جرّب مرة أخرى لتتجاوز رقمك القياسي وتحسّن خطك!`
                        ),
                        `Mastery stays at your personal best of ${rewardBanner.bestAccuracy}% — try again to beat your record!`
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
                        <span>
                          {L('ختم جديد:', 'New Seal:')} {localizeSealTitle(s.title, lang)} ({s.kanji})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Main Writing Canvas Column: Canvas + Vertical Font & Steps Rails on its left -> Actions -> Brush/Ink */}
          <div className="lg:col-span-7 bg-washi-deep/45 border border-washi-border rounded-3xl p-3.5 sm:p-5 flex flex-col items-center gap-3">
            <WritingCanvas
              kana={currentKana}
              mode={currentStepper.stage}
              resetSignal={canvasResetSignal}
              calligraphyStyle={calligraphyFont}
              guideOpacity={
                currentStepper.stage === 'trace'
                  ? Math.max(0.045, 0.11 - (currentStepper.traceDone / traceTarget) * 0.065)
                  : 0.08
              }
              onComplete={handlePracticeComplete}
              leftRail={
                <div className="flex items-stretch gap-2">
                  {/* Vertical Calligraphy Style Switcher beside the steps rail (sm+ / iPad & Desktop) */}
                  <div
                    className="hidden sm:flex w-[64px] bg-white border border-washi-border rounded-2xl py-2.5 px-1.5 shadow-xs flex-col items-center justify-between gap-1.5"
                    title={L('اختيار أسلوب الخط', 'Choose Calligraphy Style')}
                  >
                    <span className="text-[10px] font-bold text-ink-muted tracking-tight">
                      {L('الخط', 'Style')}
                    </span>
                    <div className="w-full flex flex-col items-center gap-2 flex-1 justify-center">
                      {CALLIGRAPHY_FONTS.map((f) => {
                        const active = calligraphyFont === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => handleSelectCalligraphyFont(f.id)}
                            title={L(f.descAr, f.descEn)}
                            className={`w-full py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                              active
                                ? 'bg-navy text-white border-navy shadow-xs'
                                : 'bg-washi/65 text-navy border-washi-border hover:bg-washi-deep'
                            }`}
                          >
                            <span
                              className="text-xl leading-none"
                              style={{
                                fontFamily: getFontFamilyForScript(f.id, currentKana.script),
                              }}
                            >
                              {currentKana.char}
                            </span>
                            <span
                              className={`text-[9px] font-bold leading-tight ${
                                active ? 'text-washi/90' : 'text-ink-muted'
                              }`}
                            >
                              {L(f.labelAr, f.labelEn)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Vertical Steps Rail: Trace (1..5) & Memory Test (1..3) */}
                  <div className="w-[76px] sm:w-[86px] bg-white border border-washi-border rounded-2xl py-3 px-2 shadow-xs flex flex-col items-center justify-between gap-2.5">
                  {/* Vertical Stage 1: Trace Repetitions (1..5) */}
                  <div className="w-full flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clearPendingTransition();
                        setStepperNotice(null);
                        updateCurrentStepper(currentKana.char, (prev) => ({
                          ...prev,
                          stage: 'trace',
                          traceDone: prev.traceDone >= traceTarget ? traceTarget - 1 : prev.traceDone,
                        }));
                        setCanvasResetSignal((s) => s + 1);
                      }}
                      title={L('التتبع والتعلم', 'Trace & Learn')}
                      className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                        currentStepper.stage === 'trace'
                          ? 'bg-navy text-white border-navy shadow-xs'
                          : currentStepper.traceDone >= traceTarget
                            ? 'bg-vermilion-soft/70 text-navy border-vermilion/30 hover:bg-vermilion-soft shadow-2xs'
                            : 'bg-washi/80 text-navy border-washi-border hover:bg-washi-deep shadow-2xs'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>{L('تتبع', 'Trace')}</span>
                    </button>
                    <div className="flex flex-col items-center gap-1.5">
                      {Array.from({ length: traceTarget }).map((_, idx) => {
                        const completed = idx < currentStepper.traceDone;
                        const activeDot =
                          currentStepper.stage === 'trace' && idx === currentStepper.traceDone;
                        return (
                          <span
                            key={`tr-${idx}`}
                            title={L(`التكرار ${idx + 1} من ${traceTarget}`, `Trace ${idx + 1} of ${traceTarget}`)}
                            className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition ${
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

                  {/* Subtle Divider */}
                  <div className="w-10 h-px bg-washi-border" />

                  {/* Vertical Stage 2: Memory Test Attempts (1..3) */}
                  {(() => {
                    const memoryUnlocked =
                      currentStepper.traceDone >= traceTarget ||
                      currentStepper.stage === 'memory' ||
                      currentStepper.memoryPassed ||
                      Boolean(prog?.mastered);
                    return (
                      <div className="w-full flex flex-col items-center gap-2">
                        <button
                          type="button"
                          disabled={!memoryUnlocked}
                          onClick={() => {
                            if (!memoryUnlocked) return;
                            clearPendingTransition();
                            setStepperNotice(null);
                            updateCurrentStepper(currentKana.char, (prev) => ({
                              ...prev,
                              stage: 'memory',
                            }));
                            setCanvasResetSignal((s) => s + 1);
                            speakText(currentKana.char, getScriptSpeechLocale(currentKana.script));
                          }}
                          title={L('اختبار الذاكرة', 'Memory Test')}
                          className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
                            currentStepper.stage === 'memory'
                              ? 'bg-navy text-white border-navy shadow-xs cursor-pointer'
                              : currentStepper.memoryPassed
                                ? 'bg-vermilion-soft/70 text-navy border-vermilion/30 hover:bg-vermilion-soft shadow-2xs cursor-pointer'
                                : memoryUnlocked
                                  ? 'bg-washi/80 text-navy border-navy/25 hover:bg-navy hover:text-white shadow-2xs cursor-pointer'
                                  : 'bg-washi/40 text-ink-muted/60 border-washi-border/70 cursor-not-allowed'
                          }`}
                        >
                          {!memoryUnlocked ? (
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Brain className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{L('غيبي', 'Test')}</span>
                        </button>
                        <div className="flex flex-col items-center gap-1.5">
                          {Array.from({ length: MEMORY_MAX_ATTEMPTS }).map((_, idx) => {
                            const used = idx < currentStepper.memoryAttemptsUsed;
                            const passed =
                              currentStepper.memoryPassed &&
                              idx === currentStepper.memoryAttemptsUsed;
                            const activeTry =
                              currentStepper.stage === 'memory' &&
                              !currentStepper.memoryPassed &&
                              idx === currentStepper.memoryAttemptsUsed;
                            return (
                              <span
                                key={`mem-${idx}`}
                                title={L(
                                  `المحاولة الغيبية ${idx + 1} من ${MEMORY_MAX_ATTEMPTS}`,
                                  `Memory try ${idx + 1} of ${MEMORY_MAX_ATTEMPTS}`
                                )}
                                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center justify-center border transition ${
                                  passed
                                    ? 'bg-navy text-white border-navy'
                                    : used
                                      ? 'bg-vermilion-soft text-vermilion border-vermilion/40'
                                      : activeTry
                                        ? 'bg-vermilion text-white border-vermilion ring-2 ring-vermilion/30'
                                        : memoryUnlocked
                                          ? 'bg-washi text-navy border-navy/30'
                                          : 'bg-washi/50 text-ink-muted/50 border-washi-border'
                                }`}
                              >
                                {passed ? '✓' : used ? '✕' : idx + 1}
                              </span>
                            );
                          })}
                        </div>
                        {currentStepper.memoryPassed && (
                          <button
                            type="button"
                            onClick={replayCurrentCharacter}
                            title={L(
                              'إعادة الحرف (بدون حذف البيانات المحفوظة)',
                              'Replay character (keeps saved progress)'
                            )}
                            className="w-full inline-flex items-center justify-center gap-1 px-2 py-1 rounded-xl bg-washi border border-washi-border text-[10px] sm:text-[11px] font-bold text-navy hover:bg-navy hover:text-white transition"
                          >
                            <RotateCcw className="w-3 h-3 shrink-0" />
                            <span>{L('إعادة', 'Replay')}</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}
                  </div>
                </div>
              }
            />

            {/* Compact mobile-only Calligraphy Font Switcher (on sm+ it sits vertically beside the Steps rail) */}
            <div className="flex sm:hidden w-full items-center justify-between gap-1.5 bg-white border border-washi-border rounded-2xl px-2.5 py-2 shadow-xs">
              <span className="text-[11px] font-bold text-ink-muted shrink-0">
                {L('الخط:', 'Font:')}
              </span>
              <div className="flex items-center gap-1 flex-1 justify-end">
                {CALLIGRAPHY_FONTS.map((f) => {
                  const active = calligraphyFont === f.id;
                  return (
                    <button
                      key={`mob-f-${f.id}`}
                      type="button"
                      onClick={() => handleSelectCalligraphyFont(f.id)}
                      className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 transition ${
                        active
                          ? 'bg-navy text-white border-navy'
                          : 'bg-washi/65 text-navy border-washi-border'
                      }`}
                    >
                      <span
                        className="text-sm leading-none"
                        style={{
                          fontFamily: getFontFamilyForScript(f.id, currentKana.script),
                        }}
                      >
                        {currentKana.char}
                      </span>
                      <span>{L(f.labelAr, f.labelEn)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transient Coaching / Stage Transition Notice (only appears briefly during transitions) */}
            {stepperNotice && (
              <div
                className={`w-full px-3.5 py-2 rounded-2xl text-xs font-semibold border flex flex-wrap items-center justify-between gap-2 ${
                  stepperNotice.type === 'success'
                    ? 'bg-navy text-white border-navy'
                    : stepperNotice.type === 'warn'
                      ? 'bg-vermilion-soft text-vermilion-dark border-vermilion/35'
                      : 'bg-white text-navy border-navy/20'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 text-vermilion" />
                  <span>{stepperNotice.text}</span>
                </div>
                {currentStepper.memoryPassed && (
                  <button
                    type="button"
                    onClick={replayCurrentCharacter}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-white text-navy text-[11px] font-bold hover:bg-washi transition shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{L('إعادة الحرف', 'Replay Character')}</span>
                  </button>
                )}
              </div>
            )}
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
                  {L('نتائج الدرس: نقاط القوة ونقاط الضعف', 'Lesson Results: Strengths & Focus Areas')}
                </h3>
                <p className="text-xs text-ink-muted">
                  {L(
                    g(
                      'تتحدث تلقائياً مع كل حرف تكتبينه لمعرفة ما أتقنتيه وما يحتاج تمريناً إضافياً.',
                      'تتحدث تلقائياً مع كل حرف تكتبه لمعرفة ما أتقنته وما يحتاج تمريناً إضافياً.'
                    ),
                    'Updates automatically as you write each character to highlight mastery and areas to review.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-xl bg-washi border border-washi-border text-xs font-semibold text-navy">
                {L('المكتمل:', 'Practiced:')}{' '}
                <span dir="ltr" className="font-bold">
                  {practicedReports.length} / {groupChars.length}
                </span>
              </div>
              <div className="px-3.5 py-1.5 rounded-xl bg-washi border border-washi-border text-xs font-semibold text-navy">
                {L('متوسط الدقة:', 'Avg Accuracy:')}{' '}
                <span className="text-vermilion font-bold">{lessonAvgAccuracy}%</span>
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
                  className={`text-start p-3.5 rounded-2xl border transition hover:scale-[1.02] space-y-2 ${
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
                      {r.practiced ? `${r.accuracy}%` : L('لم يبدأ', 'New')}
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
                    <span className={isEn ? 'uppercase font-semibold' : ''}>
                      {isEn ? r.kana.romaji : r.kana.arabic}
                    </span>
                    <span>
                      {isStrong
                        ? L('نقطة قوة', 'Strong')
                        : isWeak
                          ? L('يحتاج تمرين', 'Review')
                          : L(g('اضغطي للتمرين', 'اضغط للتمرين'), 'Practice')}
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
                <span>{L('نقاط القوة في هذا الدرس', 'Strengths in This Lesson')}</span>
              </div>
              {practicedReports.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {L(
                    g(
                      'ابدئي بكتابة أول حرف بالقلم لتظهر لكِ نقاط قوتك وإتقانك هنا.',
                      'ابدأ بكتابة أول حرف بالقلم لتظهر لك نقاط قوتك وإتقانك هنا.'
                    ),
                    'Write your first character to see your strengths and mastery highlights here.'
                  )}
                </p>
              ) : strengthNotes.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {L(
                    g(
                      'استمري بالتمرين الهادئ على الحروف وستظهر الحروف المتقنة (80% فأعلى) هنا.',
                      'استمر بالتمرين الهادئ على الحروف وستظهر الحروف المتقنة (80% فأعلى) هنا.'
                    ),
                    'Keep practicing calmly—characters reaching 80%+ accuracy will appear here.'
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
                <span>{L('نقاط الضعف وما يحتاج تركيزاً', 'Areas to Focus On')}</span>
              </div>
              {practicedReports.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {L(
                    g(
                      'سيحلل التطبيق اتجاه خطوطك ودقتها تلقائياً ويقترح لكِ الحروف التي تستحق مراجعة إضافية.',
                      'سيحلل التطبيق اتجاه خطوطك ودقتها تلقائياً ويقترح لك الحروف التي تستحق مراجعة إضافية.'
                    ),
                    'Sumi automatically analyzes stroke order and accuracy to suggest which kana to review.'
                  )}
                </p>
              ) : weaknessNotes.length === 0 ? (
                <p className="text-xs text-navy font-medium leading-relaxed">
                  {L(
                    'ما شاء الله! لا توجد نقاط ضعف واضحة في هذا الدرس — يمكنك الانتقال بثقة إلى الدرس التالي.',
                    'Great work! No weak spots detected in this lesson — move confidently to the next one.'
                  )}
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
                          <span>{L('إعادة تمرين', 'Retry')}</span>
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
                  {L('الدرس القادم:', 'Up next:')}{' '}
                  <strong className="text-navy">
                    {SIMILAR_GROUP_BY_ID.has(nextGroup.id)
                      ? L(nextGroup.titleAr, `Compare: ${nextGroup.chars.join(' · ')}`)
                      : localizeGroupTitle(nextGroup, lang)}
                  </strong>{' '}
                  <span className="font-jp-serif text-vermilion font-semibold">
                    ({nextGroup.jpLabel})
                  </span>
                </span>
              ) : (
                <span className="font-semibold text-navy">
                  {L(
                    g(
                      'أتممتِ جميع دروس هذا القسم بنجاح!',
                      'أتممت جميع دروس هذا القسم بنجاح!'
                    ),
                    'You have completed all lessons in this section!'
                  )}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={replayCurrentLesson}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-washi border border-washi-border text-navy text-sm font-bold hover:bg-washi-deep transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{L('إعادة الدرس', 'Replay Lesson')}</span>
              </button>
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
                <span>
                  {nextGroup
                    ? L('الانتقال للدرس التالي', 'Next Lesson')
                    : L('العودة لكل الدروس', 'Back to All Lessons')}
                </span>
                <ChevronLeft className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
              </button>
            </div>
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
  const masteredKoCons = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hangul_consonants' && p.mastered
  ).length;
  const masteredKoVowels = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hangul_vowels' && p.mastered
  ).length;
  const masteredHanzi = Array.from(progressMap.values()).filter(
    (p) => p.script === 'hanzi' && p.mastered
  ).length;

  const masteredByLang: Record<LearningLang, number> = {
    ja: masteredHiragana + masteredKatakana,
    ko: masteredKoCons + masteredKoVowels,
    zh: masteredHanzi,
  };

  const heroMeta =
    learningLang === 'ko'
      ? {
          watermark: '서예',
          title: L('دوجو الكتابة الكورية (هانغل)', 'Korean Hangul Writing Dojo'),
          desc: L(
            g(
              'تعلّمي السواكن وحروف العلة الكورية بترتيب الخطوط الهندسي الصحيح، من السواكن الأساسية حتى المشدّدة والمركّبة.',
              'تعلّم السواكن وحروف العلة الكورية بترتيب الخطوط الهندسي الصحيح، من السواكن الأساسية حتى المشدّدة والمركّبة.'
            ),
            'Learn Korean Hangul consonants and vowels with crisp geometric stroke order—from basics to tense and compound jamo.'
          ),
        }
      : learningLang === 'zh'
        ? {
            watermark: '书法',
            title: L('دوجو الكتابة الصينية (هانزي HSK 1)', 'Chinese Hanzi Writing Dojo (HSK 1)'),
            desc: L(
              g(
                'ابدئي بأهم 50 رمزاً صينياً للمبتدئين مقسّمة حسب المواضيع (الأرقام، الطبيعة، الإنسان، الحياة اليومية) مع النطق بالبينيين.',
                'ابدأ بأهم 50 رمزاً صينياً للمبتدئين مقسّمة حسب المواضيع (الأرقام، الطبيعة، الإنسان، الحياة اليومية) مع النطق بالبينيين.'
              ),
              'Master 50 essential beginner Hanzi organized by theme (Numbers, Nature, People, Daily Life) with Pinyin and audio.'
            ),
          }
        : {
            watermark: '書道',
            title: L('دوجو الكتابة اليابانية', 'Japanese Writing Dojo'),
            desc: L(
              g(
                'تعلّمي الحروف خطوة بخطوة بدون استعجال. اختاري مجموعة صغيرة، شاهدي حركة الخطوط، تتبّعيها بقلمك، ثم اختبري ذاكرتك.',
                'تعلّم الحروف خطوة بخطوة بدون استعجال. اختر مجموعة صغيرة، شاهد حركة الخطوط، تتبّعها بقلمك، ثم اختبر ذاكرتك.'
              ),
              'Learn kana calmly step by step. Pick a row, watch the stroke order, trace with your pen, and test your memory.'
            ),
          };

  const ALL_VARIANTS: KanaVariant[] = [
    'basic',
    'dakuten',
    'handakuten',
    'tense',
    'compound',
    'radical',
    'hsk1',
  ];

  return (
    <div className="space-y-5">
      {/* Calm Learning Language Capsule Switcher (Japanese | Korean | Chinese) */}
      <LearningLangBar
        value={learningLang}
        onChange={handleSwitchLearningLang}
        masteredCounts={masteredByLang}
      />

      {/* Header Banner */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-8 font-jp-serif text-[140px] text-white/5 select-none pointer-events-none">
          {heroMeta.watermark}
        </div>
        <BotanicalDecor lang={learningLang} placement="hero" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-washi/80 bg-white/10 px-3 py-1 rounded-full">
              <Feather className="w-3.5 h-3.5 text-vermilion" />
              <span>
                {L('منهج تدريجي هادئ لقلم الآيباد', 'Calm, step-by-step curriculum for Apple Pencil')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">{heroMeta.title}</h1>
            <p className="text-sm text-washi/80 leading-relaxed">{heroMeta.desc}</p>
          </div>

          {/* Language-specific Sub-Tab Switcher */}
          <div className="flex flex-wrap bg-navy-dark/80 backdrop-blur-sm border border-white/20 shadow-sm rounded-2xl p-1.5 shrink-0 self-start sm:self-center gap-1">
            {learningLang === 'ja' && (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedTab('hiragana')}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                    selectedTab === 'hiragana'
                      ? 'bg-washi text-navy shadow-sm'
                      : 'text-washi/75 hover:text-white'
                  }`}
                >
                  <span>{L('الهيراغانا · ひらがな', 'Hiragana · ひらがな')}</span>
                  <span className="text-[11px] opacity-75">
                    <span dir="ltr">
                      {masteredHiragana} / {HIRAGANA_COUNT}
                    </span>{' '}
                    {L('متقن', 'mastered')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTab('katakana')}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                    selectedTab === 'katakana'
                      ? 'bg-washi text-navy shadow-sm'
                      : 'text-washi/75 hover:text-white'
                  }`}
                >
                  <span>{L('الكاتاكانا · カタカナ', 'Katakana · カタカナ')}</span>
                  <span className="text-[11px] opacity-75">
                    <span dir="ltr">
                      {masteredKatakana} / {KATAKANA_COUNT}
                    </span>{' '}
                    {L('متقن', 'mastered')}
                  </span>
                </button>
              </>
            )}

            {learningLang === 'ko' && (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedTab('hangul_consonants')}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                    selectedTab === 'hangul_consonants'
                      ? 'bg-washi text-navy shadow-sm'
                      : 'text-washi/75 hover:text-white'
                  }`}
                >
                  <span>{L('السواكن · 자음', 'Consonants · 자음')}</span>
                  <span className="text-[11px] opacity-75">
                    <span dir="ltr">
                      {masteredKoCons} / {KOREAN_CONSONANTS_COUNT}
                    </span>{' '}
                    {L('متقن', 'mastered')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTab('hangul_vowels')}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                    selectedTab === 'hangul_vowels'
                      ? 'bg-washi text-navy shadow-sm'
                      : 'text-washi/75 hover:text-white'
                  }`}
                >
                  <span>{L('حروف العلة · 모음', 'Vowels · 모음')}</span>
                  <span className="text-[11px] opacity-75">
                    <span dir="ltr">
                      {masteredKoVowels} / {KOREAN_VOWELS_COUNT}
                    </span>{' '}
                    {L('متقن', 'mastered')}
                  </span>
                </button>
              </>
            )}

            {learningLang === 'zh' && (
              <button
                type="button"
                onClick={() => setSelectedTab('hanzi')}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                  selectedTab === 'hanzi'
                    ? 'bg-washi text-navy shadow-sm'
                    : 'text-washi/75 hover:text-white'
                }`}
              >
                <span>{L('رموز HSK 1 · 汉字', 'HSK 1 Hanzi · 汉字')}</span>
                <span className="text-[11px] opacity-75">
                  <span dir="ltr">
                    {masteredHanzi} / {HANZI_COUNT}
                  </span>{' '}
                  {L('متقن', 'mastered')}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedTab('similar');
                setSimilarFilter('all');
              }}
              className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition flex flex-col items-center ${
                selectedTab === 'similar'
                  ? 'bg-washi text-navy shadow-sm'
                  : 'text-washi/75 hover:text-white'
              }`}
            >
              <span>
                {learningLang === 'ko'
                  ? L('متشابهة بالشكل · 비슷한 글자', 'Similar Shapes · 비슷한 글자')
                  : learningLang === 'zh'
                    ? L('متشابهة بالشكل · 形近字', 'Similar Shapes · 形近字')
                    : L('متشابهة بالشكل · 似た文字', 'Similar Shapes · 似た文字')}
              </span>
              <span className="text-[11px] opacity-75">
                {L(`${langSimilarGroups.length} مجموعة تمييز`, `${langSimilarGroups.length} lookalike sets`)}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Visually Similar Characters Tab */}
      {selectedTab === 'similar' ? (
        <div className="space-y-5">
          {/* Sub-filter bar */}
          <div className="bg-white border border-washi-border rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-navy font-bold text-base">
                <Eye className="w-4 h-4 text-vermilion" />
                <span>
                  {L(
                    'أحرف متشابهة بالشكل ومختلفة بالنطق',
                    'Visually Similar Characters with Different Sounds'
                  )}
                </span>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">
                {L(
                  g(
                    'كل مجموعة تضم أحرفاً من نفس التصنيف يسهل الخلط بينها بصرياً. استمعي للصوت وقارني بينها ثم تدرّبي على كتابتها معاً.',
                    'كل مجموعة تضم أحرفاً من نفس التصنيف يسهل الخلط بينها بصرياً. استمع للصوت وقارن بينها ثم تدرّب على كتابتها معاً.'
                  ),
                  'Each set groups lookalike characters from the same category. Listen, compare their visual cues, and practice writing them side by side.'
                )}
              </p>
            </div>
            {learningLang !== 'zh' && (
              <div className="flex bg-washi rounded-xl p-1 border border-washi-border shrink-0 self-start sm:self-center">
                {(learningLang === 'ja'
                  ? [
                      {
                        id: 'all' as const,
                        label: L(`الكل (${langSimilarGroups.length})`, `All (${langSimilarGroups.length})`),
                      },
                      {
                        id: 'hiragana' as const,
                        label: L(
                          `هيراغانا (${langSimilarGroups.filter((s) => s.script === 'hiragana').length})`,
                          `Hiragana (${langSimilarGroups.filter((s) => s.script === 'hiragana').length})`
                        ),
                      },
                      {
                        id: 'katakana' as const,
                        label: L(
                          `كاتاكانا (${langSimilarGroups.filter((s) => s.script === 'katakana').length})`,
                          `Katakana (${langSimilarGroups.filter((s) => s.script === 'katakana').length})`
                        ),
                      },
                    ]
                  : [
                      {
                        id: 'all' as const,
                        label: L(`الكل (${langSimilarGroups.length})`, `All (${langSimilarGroups.length})`),
                      },
                      {
                        id: 'hangul_consonants' as const,
                        label: L(
                          `السواكن (${langSimilarGroups.filter((s) => s.script === 'hangul_consonants').length})`,
                          `Consonants (${langSimilarGroups.filter((s) => s.script === 'hangul_consonants').length})`
                        ),
                      },
                      {
                        id: 'hangul_vowels' as const,
                        label: L(
                          `العلة (${langSimilarGroups.filter((s) => s.script === 'hangul_vowels').length})`,
                          `Vowels (${langSimilarGroups.filter((s) => s.script === 'hangul_vowels').length})`
                        ),
                      },
                    ]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSimilarFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      similarFilter === opt.id
                        ? 'bg-navy text-white shadow-2xs'
                        : 'text-ink-muted hover:text-navy'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Similar Groups Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredSimilarGroups.map((sg) => {
              const masteredCount = sg.items.filter(
                (item) => progressMap.get(item.char)?.mastered
              ).length;
              const allMastered = masteredCount === sg.items.length;

              return (
                <div
                  key={sg.id}
                  id={`lesson-card-${sg.id}`}
                  className={`bg-white border rounded-3xl p-5 shadow-xs hover:border-navy/35 transition flex flex-col justify-between gap-4 scroll-mt-24 ${
                    highlightedGroupId === sg.id
                      ? 'border-vermilion/55 ring-2 ring-vermilion/25'
                      : 'border-washi-border'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            sg.script === 'hiragana' || sg.script === 'hangul_consonants' || sg.script === 'hanzi'
                              ? 'bg-navy/10 text-navy border-navy/20'
                              : 'bg-vermilion-soft text-vermilion-dark border-vermilion/25'
                          }`}
                        >
                          {sg.script === 'hiragana'
                            ? L('هيراغانا', 'Hiragana')
                            : sg.script === 'katakana'
                              ? L('كاتاكانا', 'Katakana')
                              : sg.script === 'hangul_consonants'
                                ? L('سواكن كورية', 'Hangul Consonants')
                                : sg.script === 'hangul_vowels'
                                  ? L('علة كورية', 'Hangul Vowels')
                                  : L('هانزي صيني', 'Chinese Hanzi')}
                        </span>
                        <span className="font-jp-hand text-sm font-bold text-ink">
                          {sg.items.map((i) => i.char).join('  ·  ')}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-navy mt-2">
                        {L(sg.titleAr, sg.titleEn)}
                      </h3>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {L(sg.subtitleAr, sg.subtitleEn)}
                      </p>
                    </div>
                    {allMastered && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-vermilion bg-vermilion-soft px-2.5 py-1 rounded-xl shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{L('متقنة', 'Mastered')}</span>
                      </span>
                    )}
                  </div>

                  {/* Side-by-side Character Comparison Cards */}
                  <div
                    className={`grid gap-2.5 ${
                      sg.items.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                    }`}
                  >
                    {sg.items.map((item, idx) => {
                      const k = CHAR_BY_GLYPH.get(item.char);
                      const prog = progressMap.get(item.char);
                      return (
                        <div
                          key={item.char}
                          className={`rounded-2xl border p-3 flex flex-col items-center text-center gap-1.5 transition ${
                            prog?.mastered
                              ? 'bg-vermilion-soft/50 border-vermilion/30'
                              : 'bg-washi/60 border-washi-border'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between">
                            <span className="text-[10px] font-semibold text-ink-muted">
                              {k?.romaji}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakText(
                                  item.char,
                                  getScriptSpeechLocale(k?.script ?? sg.script)
                                )
                              }
                              title={L(
                                `استماع لنطق ${k?.arabic ?? item.char}`,
                                `Listen to ${k?.romaji ?? item.char}`
                              )}
                              className="p-1 rounded-lg bg-white border border-washi-border text-navy hover:text-vermilion hover:border-vermilion/40 transition"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => openGroup(sg.id, idx)}
                            className="group flex flex-col items-center gap-1 w-full py-1"
                          >
                            <span className="font-jp-hand text-4xl text-navy leading-none group-hover:scale-105 transition">
                              {item.char}
                            </span>
                            <span className="text-xs font-bold text-vermilion mt-1">
                              {isEn
                                ? k?.script === 'hanzi'
                                  ? HANZI_ENGLISH_MEANINGS[item.char] ?? k?.romaji
                                  : k?.romaji
                                : k?.arabic}
                            </span>
                          </button>
                          <p className="text-[11px] text-ink-muted leading-snug pt-1 border-t border-washi-border/70 w-full">
                            {L(item.markerAr, item.markerEn)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Key Visual Difference Tip */}
                  <div className="bg-washi/70 border border-washi-border rounded-2xl px-3.5 py-2.5 text-xs text-ink leading-relaxed">
                    <span className="font-bold text-vermilion">
                      {L('الفرق البصري: ', 'Visual Cue: ')}
                    </span>
                    <span>
                      {isEn ? sg.diffTipEn : adaptCurricularText(sg.diffTipAr, gender)}
                    </span>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-ink-muted">
                      {L('الإتقان:', 'Mastered:')}{' '}
                      <strong className="text-navy" dir="ltr">
                        {masteredCount} / {sg.items.length}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => openGroup(sg.id, 0)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-vermilion transition"
                    >
                      <Feather className="w-3.5 h-3.5" />
                      <span>{L(g('تدرّبي على التمييز', 'تدرّب على التمييز'), 'Practice Distinction')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Standard Lessons Grid for Active Learning Language & Script */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGroups.map((group) => {
            const masteredInGroup = group.chars.filter((c) => progressMap.get(c)?.mastered).length;
            const pct = Math.round((masteredInGroup / group.chars.length) * 100);
            return (
              <div
                key={group.id}
                id={`lesson-card-${group.id}`}
                className={`bg-white border rounded-3xl p-5 shadow-xs hover:border-navy/35 transition flex flex-col justify-between gap-4 scroll-mt-24 ${
                  highlightedGroupId === group.id
                    ? 'border-vermilion/55 ring-2 ring-vermilion/25'
                    : 'border-washi-border'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-washi text-navy border border-washi-border">
                        {L(`الدرس ${group.order}`, `Lesson ${group.order}`)}
                      </span>
                      <span className="font-jp-serif text-sm font-bold text-vermilion">
                        {group.jpLabel}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy mt-2">
                      {localizeGroupTitle(group, lang)}
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {isEn
                        ? localizeGroupSubtitle(group, lang)
                        : adaptCurricularText(group.subtitleAr, gender)}
                    </p>
                  </div>
                  {pct === 100 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-vermilion bg-vermilion-soft px-2.5 py-1 rounded-xl">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{L('مكتمل', 'Complete')}</span>
                    </span>
                  )}
                </div>

                {/* Character Preview Tiles grouped by variant capsule */}
                <div className="space-y-3">
                  {ALL_VARIANTS.map((variantKey) => {
                    const variantEntries = group.chars
                      .map((ch, idx) => ({ ch, idx, kana: CHAR_BY_GLYPH.get(ch) }))
                      .filter((entry) => (entry.kana?.variant ?? 'basic') === variantKey);
                    if (variantEntries.length === 0) return null;
                    const vMeta = getKanaVariantMeta(variantKey, lang);
                    return (
                      <div key={variantKey} className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${vMeta.pillClass}`}
                          >
                            {vMeta.fullLabel}
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                          {variantEntries.map(({ ch, idx, kana }) => {
                            const prog = progressMap.get(ch);
                            const isDerived =
                              variantKey === 'dakuten' ||
                              variantKey === 'handakuten' ||
                              variantKey === 'tense' ||
                              variantKey === 'compound';
                            return (
                              <button
                                key={ch}
                                type="button"
                                onClick={() => openGroup(group.id, idx)}
                                className={`py-2.5 px-1 rounded-2xl border text-center transition hover:scale-[1.03] ${
                                  prog?.mastered
                                    ? 'bg-vermilion-soft/70 border-vermilion/35 text-navy'
                                    : prog && prog.attempts > 0
                                      ? 'bg-navy/5 border-navy/25 text-navy'
                                      : isDerived
                                        ? 'bg-white border-vermilion/25 text-ink hover:bg-vermilion-soft/30'
                                        : 'bg-washi/60 border-washi-border text-ink hover:bg-washi-deep'
                                }`}
                              >
                                <div className="font-jp-hand text-2xl leading-tight">{ch}</div>
                                <div className="text-[10px] text-ink-muted mt-0.5 truncate">
                                  {isEn
                                    ? kana?.script === 'hanzi'
                                      ? HANZI_ENGLISH_MEANINGS[ch] ?? kana?.romaji
                                      : kana?.romaji
                                    : kana?.arabic.split(' (')[0]}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Progress + Start Button */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between text-[11px] text-ink-muted">
                      <span>{L('التقدم', 'Progress')}</span>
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
                    {masteredInGroup > 0
                      ? L('مواصلة التمرين', 'Continue')
                      : L(g('ابدئي الكتابة', 'ابدأ الكتابة'), 'Start Writing')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Section Navigation Bar (Previous on Right, Next on Left in RTL) */}
      {(() => {
        const tabsOrder: Array<{ id: LessonTabId; labelAr: string; labelEn: string }> =
          learningLang === 'ko'
            ? [
                { id: 'hangul_consonants', labelAr: 'الحروف الساكنة', labelEn: 'Consonants' },
                { id: 'hangul_vowels', labelAr: 'الحروف المتحركة', labelEn: 'Vowels' },
                { id: 'similar', labelAr: 'المتشابهة بالشكل', labelEn: 'Visually Similar' },
              ]
            : learningLang === 'zh'
              ? [
                  { id: 'hanzi', labelAr: 'رموز HSK 1', labelEn: 'HSK 1 Hanzi' },
                  { id: 'similar', labelAr: 'المتشابهة بالشكل', labelEn: 'Visually Similar' },
                ]
              : [
                  { id: 'hiragana', labelAr: 'الهيراغانا', labelEn: 'Hiragana' },
                  { id: 'katakana', labelAr: 'الكاتاكانا', labelEn: 'Katakana' },
                  { id: 'similar', labelAr: 'المتشابهة بالشكل', labelEn: 'Visually Similar' },
                ];

        const curIdx = tabsOrder.findIndex((t) => t.id === selectedTab);
        const prevTab = curIdx > 0 ? tabsOrder[curIdx - 1] : null;
        const nextTab = curIdx >= 0 && curIdx < tabsOrder.length - 1 ? tabsOrder[curIdx + 1] : null;

        if (!prevTab && !nextTab) return null;

        return (
          <div className="pt-4 border-t border-washi-border flex flex-wrap items-center justify-between gap-3">
            {prevTab ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedTab(prevTab.id);
                  scrollToNextLessonInTab(prevTab.id);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-washi-border text-navy text-sm font-bold hover:bg-washi-deep transition shadow-xs"
              >
                <ChevronRight className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
                <span>
                  {L(
                    `${g('انتقلي', 'انتقل')} إلى ${prevTab.labelAr}`,
                    `Back to ${prevTab.labelEn}`
                  )}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextTab && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTab(nextTab.id);
                  scrollToNextLessonInTab(nextTab.id);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-navy text-white text-sm font-bold hover:bg-vermilion transition shadow-xs"
              >
                <span>
                  {L(
                    `${g('انتقلي', 'انتقل')} إلى ${nextTab.labelAr}`,
                    `Go to ${nextTab.labelEn}`
                  )}
                </span>
                <ChevronLeft className={`w-4 h-4 ${isEn ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        );
      })()}
    </div>
  );
};
