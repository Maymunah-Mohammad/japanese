import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { getStroke } from 'perfect-freehand';
import {
  RotateCcw,
  Play,
  PenTool,
  Feather,
  Pencil,
  CheckCircle2,
  AlertCircle,
  Grid,
  Hand,
  Undo2,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  pointsToSmoothSvgPath,
  getScriptSpeechLocale,
  type KanaChar,
  type StrokePoint,
} from '../data/kanaData';
import {
  evaluateFullCharacter,
  evaluateSingleStroke,
  speakText,
} from '../lib/strokeEvaluator';
import { useGender } from '../lib/gender';
import { useLang } from '../lib/i18n';
import { clearFontInkBoxCache, fitStrokesToFontGlyph } from '../lib/fontStrokeFitter';

export type WritingMode = 'trace' | 'memory' | 'free' | 'live';
export type BrushKind = 'brush' | 'pen' | 'pencil';

interface RawPoint {
  x: number;
  y: number;
  pressure: number;
  rawPressure?: number;
}

/**
 * Calibrates Apple Pencil pressure so light-handed stylus writing still renders a rich,
 * expressive brush stroke proportional to the guide channel (instead of a hairline needle).
 */
function mapStylusPressure(rawPressure: number): number {
  const clamped = Math.max(0.05, Math.min(1, rawPressure || 0.5));
  return 0.44 + Math.pow(clamped, 0.65) * 0.56;
}

/**
 * Removes tiny near-zero-pressure lift-off flick artifacts emitted by iPadOS when lifting
 * Apple Pencil off the glass, preserving the genuine intended stroke end.
 */
function trimStylusLiftTail(pts: RawPoint[]): RawPoint[] {
  if (pts.length < 6) return pts;
  let end = pts.length;
  const maxTrim = Math.min(4, Math.floor(pts.length * 0.12));
  let trimmed = 0;
  while (trimmed < maxTrim && end > 4) {
    const p = pts[end - 1];
    if (p.rawPressure !== undefined && p.rawPressure < 0.04) {
      end -= 1;
      trimmed += 1;
    } else {
      break;
    }
  }
  return pts.slice(0, end);
}

interface StoredStroke {
  raw: RawPoint[];
  norm: StrokePoint[];
  color: string;
  brush: BrushKind;
}

interface WritingCanvasProps {
  kana: KanaChar;
  mode: WritingMode;
  compact?: boolean;
  resetSignal?: number;
  guideOpacity?: number;
  /** Number of reference strokes to reveal as progressive hints in memory mode (0 = hidden) */
  revealedHintStrokes?: number;
  /** Optional sleek vertical progress/controls rail rendered directly to the left of the canvas square */
  leftRail?: React.ReactNode;
  onComplete?: (result: {
    accuracy: number;
    strokesCount: number;
    dataUrl: string;
    feedbackAr: string;
    directionMistakes?: number;
    retryMistakes?: number;
    strokeScores?: number[];
  }) => void;
  submitLabel?: string;
}

const BRUSH_PRESETS: Record<
  BrushKind,
  { label: string; size: number; thinning: number; smoothing: number; streamline: number; opacity: number }
> = {
  brush: { label: 'فرشاة سُومي', size: 19, thinning: 0.52, smoothing: 0.62, streamline: 0.58, opacity: 0.96 },
  pen: { label: 'قلم حبر', size: 12, thinning: 0.18, smoothing: 0.58, streamline: 0.56, opacity: 1 },
  pencil: { label: 'قلم رصاص', size: 9.5, thinning: 0.28, smoothing: 0.52, streamline: 0.5, opacity: 0.8 },
};

const INK_COLORS = [
  { id: 'sumi', labelAr: 'أسود الحبر', labelEn: 'Sumi Black', hex: '#141414' },
  { id: 'navy', labelAr: 'كحلي ياباني', labelEn: 'Japanese Navy', hex: '#162447' },
  { id: 'vermilion', labelAr: 'أحمر الختم', labelEn: 'Hanko Vermilion', hex: '#C83E37' },
];

function getSvgPathFromStroke(stroke: number[][]): string {
  if (!stroke.length) return '';
  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...stroke[0], 'Q']
  );
  d.push('Z');
  return d.join(' ');
}

export const WritingCanvas: React.FC<WritingCanvasProps> = ({
  kana,
  mode,
  compact = false,
  resetSignal = 0,
  guideOpacity,
  revealedHintStrokes = 0,
  leftRail,
  onComplete,
  submitLabel,
}) => {
  const { gender, g } = useGender();
  const { lang, isEn, L } = useLang();
  const containerRef = useRef<HTMLDivElement>(null);
  const ghostCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activePointerTypeRef = useRef<string>('touch');

  const [brush, setBrush] = useState<BrushKind>('brush');
  const [inkColor, setInkColor] = useState<string>('#141414');
  const [showGrid, setShowGrid] = useState(true);
  const [showGlyphGuide, setShowGlyphGuide] = useState(mode !== 'free');
  const [applePencilOnly, setApplePencilOnly] = useState(false);

  const [strokes, setStrokes] = useState<StoredStroke[]>([]);
  const [activePoints, setActivePoints] = useState<RawPoint[] | null>(null);
  const [strokeScores, setStrokeScores] = useState<number[]>([]);
  const [directionMistakes, setDirectionMistakes] = useState(0);
  const [retryMistakes, setRetryMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: 'neutral' | 'success' | 'warn';
    text: string;
    accuracy?: number;
  } | null>(null);
  const [memoryRevealed, setMemoryRevealed] = useState(false);
  const [animatingStrokeIdx, setAnimatingStrokeIdx] = useState<number | null>(null);
  const [lastPointerType, setLastPointerType] = useState<string | null>(null);
  const [fontsReadyVersion, setFontsReadyVersion] = useState(0);

  const isHanzi = kana.script === 'hanzi';
  const isKorean =
    kana.script === 'hangul_consonants' || kana.script === 'hangul_vowels';
  const ghostFontSize = isHanzi ? 84 : isKorean ? 86 : 86;
  const ghostYPos = isHanzi ? 50.5 : 51;
  const resolvedFontFamily = isKorean
    ? '"Gowun Dodum", "Klee One", "Apple SD Gothic Neo", sans-serif'
    : isHanzi
      ? '"Klee One", "Kaiti SC", "STKaiti", serif'
      : '"Klee One", "Gowun Dodum", "Hiragino Kaku Gothic ProN", "Yu Mincho", serif';

  const primaryFontName = isKorean ? '"Gowun Dodum"' : '"Klee One"';

  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return;
    let cancelled = false;
    const bump = () => {
      if (cancelled) return;
      clearFontInkBoxCache();
      setFontsReadyVersion((v) => v + 1);
    };
    document.fonts.ready.then(bump).catch(() => {});
    document.fonts
      .load(`400 ${ghostFontSize}px ${primaryFontName}`, kana.char)
      .then(bump)
      .catch(() => {});
    const onLoadingDone = () => bump();
    document.fonts.addEventListener?.('loadingdone', onLoadingDone);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener?.('loadingdone', onLoadingDone);
    };
  }, [primaryFontName, ghostFontSize, kana.char]);

  const activeStrokes = useMemo(() => {
    return fitStrokesToFontGlyph({
      char: kana.char,
      fontFamily: resolvedFontFamily,
      fontSize: ghostFontSize,
      yPos: ghostYPos,
      strokes: kana.strokes,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kana, resolvedFontFamily, ghostFontSize, ghostYPos, fontsReadyVersion]);

  const currentExpectedIdx = strokes.length;
  const isTraceComplete = mode === 'trace' && strokes.length >= activeStrokes.length;

  // Reset strokes when character, mode, or resetSignal changes
  useEffect(() => {
    setStrokes([]);
    setActivePoints(null);
    setStrokeScores([]);
    setDirectionMistakes(0);
    setRetryMistakes(0);
    setFeedback(null);
    setMemoryRevealed(false);
    setAnimatingStrokeIdx(null);
  }, [kana.char, mode, resetSignal]);

  // Reset guide visibility only when switching character or mode (keeps user's hide-guide choice across reps)
  useEffect(() => {
    if (mode === 'free') setShowGlyphGuide(false);
    else if (mode === 'trace') setShowGlyphGuide(true);
  }, [kana.char, mode]);

  // Animate stroke demonstration sequentially
  const playStrokeAnimation = useCallback(() => {
    setAnimatingStrokeIdx(0);
  }, []);

  useEffect(() => {
    if (animatingStrokeIdx === null) return;
    if (animatingStrokeIdx >= activeStrokes.length) {
      const doneTimer = setTimeout(() => setAnimatingStrokeIdx(null), 500);
      return () => clearTimeout(doneTimer);
    }
    const nextTimer = setTimeout(() => {
      setAnimatingStrokeIdx((prev) => (prev === null ? null : prev + 1));
    }, 950);
    return () => clearTimeout(nextTimer);
  }, [animatingStrokeIdx, activeStrokes.length]);

  // Render strokes onto high-DPI HTML5 canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const width = Math.max(200, Math.round(rect.width));
    const height = Math.max(200, Math.round(rect.height));

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const drawSingle = (pts: RawPoint[], color: string, kind: BrushKind) => {
      if (pts.length === 0) return;
      const preset = BRUSH_PRESETS[kind];
      const scaleFactor = width / 380;
      const outline = getStroke(
        pts.map((p) => [p.x, p.y, p.pressure]),
        {
          size: preset.size * scaleFactor,
          thinning: preset.thinning,
          smoothing: preset.smoothing,
          streamline: preset.streamline,
          simulatePressure: pts.every((p) => p.pressure === 0.5),
          start: { taper: kind === 'brush' ? 12 : 4, cap: true },
          end: { taper: kind === 'brush' ? 24 : 6, cap: true },
        }
      );
      const pathData = getSvgPathFromStroke(outline);
      if (!pathData) return;
      ctx.globalAlpha = preset.opacity;
      ctx.fillStyle = color;
      ctx.fill(new Path2D(pathData));
    };

    for (const s of strokes) {
      drawSingle(s.raw, s.color, s.brush);
    }
    if (activePoints && activePoints.length > 0) {
      drawSingle(activePoints, inkColor, brush);
    }

    ctx.restore();
  }, [strokes, activePoints, inkColor, brush]);

  const shouldShowGhost =
    (mode === 'trace' && showGlyphGuide) ||
    (mode === 'free' && showGlyphGuide) ||
    (mode === 'memory' && memoryRevealed);

  const redrawGhostCanvas = useCallback(() => {
    const ghostCanvas = ghostCanvasRef.current;
    if (!ghostCanvas) return;
    const rect = ghostCanvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (ghostCanvas.width !== targetW || ghostCanvas.height !== targetH) {
      ghostCanvas.width = targetW;
      ghostCanvas.height = targetH;
    }

    const ctx = ghostCanvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    if (shouldShowGhost) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `400 ${(ghostFontSize / 100) * rect.width}px ${resolvedFontFamily}`;
      ctx.fillStyle = mode === 'memory' ? '#C83E37' : '#162447';
      ctx.globalAlpha =
        mode === 'memory'
          ? 0.24
          : Math.min(0.22, Math.max(0.065, (guideOpacity ?? 0.095) * 1.45));
      ctx.fillText(kana.char, rect.width * 0.5, rect.height * (ghostYPos / 100));
    }

    ctx.restore();
  }, [
    shouldShowGhost,
    kana.char,
    ghostFontSize,
    ghostYPos,
    resolvedFontFamily,
    mode,
    guideOpacity,
    fontsReadyVersion,
  ]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  useEffect(() => {
    redrawGhostCanvas();
  }, [redrawGhostCanvas]);

  useEffect(() => {
    const onResize = () => {
      redrawCanvas();
      redrawGhostCanvas();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [redrawCanvas, redrawGhostCanvas]);

  const exportSnapshot = useCallback((): string => {
    const src = canvasRef.current;
    if (!src) return '';
    const out = document.createElement('canvas');
    out.width = 240;
    out.height = 240;
    const ctx = out.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 240, 240);
    ctx.strokeStyle = '#EAE0D0';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(120, 0);
    ctx.lineTo(120, 240);
    ctx.moveTo(0, 120);
    ctx.lineTo(240, 120);
    ctx.stroke();
    ctx.drawImage(src, 0, 0, 240, 240);
    return out.toDataURL('image/png');
  }, []);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>): RawPoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (e.pointerType === 'pen') {
      return { x, y, pressure: mapStylusPressure(e.pressure), rawPressure: e.pressure };
    }
    return { x, y, pressure: 0.5 };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (applePencilOnly && e.pointerType !== 'pen') return;
    if (mode === 'trace' && isTraceComplete) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerTypeRef.current = e.pointerType;
    setLastPointerType(e.pointerType);
    setAnimatingStrokeIdx(null);
    const pt = toCanvasCoords(e);
    setActivePoints([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activePoints) return;
    if (applePencilOnly && e.pointerType !== 'pen') return;
    e.preventDefault();

    // Use coalesced events when available for ultra-smooth 120Hz Apple Pencil ProMotion tracking!
    const nativeEv = e.nativeEvent as PointerEvent;
    const coalesced =
      typeof nativeEv.getCoalescedEvents === 'function' ? nativeEv.getCoalescedEvents() : null;
    const rect = e.currentTarget.getBoundingClientRect();

    if (coalesced && coalesced.length > 0) {
      const additions: RawPoint[] = coalesced.map((ce) =>
        ce.pointerType === 'pen'
          ? {
              x: ce.clientX - rect.left,
              y: ce.clientY - rect.top,
              pressure: mapStylusPressure(ce.pressure),
              rawPressure: ce.pressure,
            }
          : {
              x: ce.clientX - rect.left,
              y: ce.clientY - rect.top,
              pressure: 0.5,
            }
      );
      setActivePoints((prev) => {
        if (!prev) return additions;
        const next = [...prev];
        for (const pt of additions) {
          const last = next[next.length - 1];
          // Skip sub-pixel duplicate samples to keep Apple Pencil curves silky and jitter-free
          if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 1.1) {
            next.push(pt);
          }
        }
        return next;
      });
    } else {
      const pt = toCanvasCoords(e);
      setActivePoints((prev) => (prev ? [...prev, pt] : [pt]));
    }
  };

  const finishStroke = () => {
    if (!activePoints || activePoints.length === 0) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    const w = rect?.width || 360;
    const h = rect?.height || 360;
    const pointerType = activePointerTypeRef.current;

    const cleanedRaw = pointerType === 'pen' ? trimStylusLiftTail(activePoints) : activePoints;
    const normPoints: StrokePoint[] = cleanedRaw.map((p) => [
      (p.x / w) * 100,
      (p.y / h) * 100,
    ]);

    if (mode === 'trace') {
      const expected = activeStrokes[currentExpectedIdx];
      if (!expected) {
        setActivePoints(null);
        return;
      }
      const check = evaluateSingleStroke(
        normPoints,
        expected,
        false,
        90,
        gender,
        lang,
        pointerType
      );
      if (check.passed) {
        const nextStrokes: StoredStroke[] = [
          ...strokes,
          { raw: cleanedRaw, norm: normPoints, color: inkColor, brush },
        ];
        const nextScores = [...strokeScores, check.score];
        setStrokes(nextStrokes);
        setStrokeScores(nextScores);
        setActivePoints(null);

        if (nextStrokes.length >= activeStrokes.length) {
          const avg = Math.round(nextScores.reduce((a, b) => a + b, 0) / nextScores.length);
          const msg = L(
            g(
              `أحسنتِ! أتممتِ حرف ${kana.char} بدقة ${avg}%`,
              `أحسنت! أتممت حرف ${kana.char} بدقة ${avg}%`
            ),
            `Well done! Completed ${kana.char} with ${avg}% accuracy`
          );
          setFeedback({ type: 'success', text: msg, accuracy: avg });
          speakText(kana.char, getScriptSpeechLocale(kana.script));
          // Let canvas paint final stroke before snapshot
          requestAnimationFrame(() => {
            onComplete?.({
              accuracy: avg,
              strokesCount: nextStrokes.length,
              dataUrl: exportSnapshot(),
              feedbackAr: msg,
              directionMistakes,
              retryMistakes,
              strokeScores: nextScores,
            });
          });
        } else {
          setFeedback({ type: 'success', text: check.feedbackAr });
        }
      } else {
        setActivePoints(null);
        setRetryMistakes((c) => c + 1);
        if (check.directionError) {
          setDirectionMistakes((c) => c + 1);
        }
        setFeedback({ type: 'warn', text: check.feedbackAr });
      }
      return;
    }

    // Memory / Free / Live modes: accept any stroke freely until user clicks verify/submit
    setStrokes((prev) => [...prev, { raw: cleanedRaw, norm: normPoints, color: inkColor, brush }]);
    setActivePoints(null);
    setFeedback(null);
  };

  const handleClear = () => {
    setStrokes([]);
    setActivePoints(null);
    setStrokeScores([]);
    setDirectionMistakes(0);
    setRetryMistakes(0);
    setFeedback(null);
    setMemoryRevealed(false);
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    setStrokes((prev) => prev.slice(0, -1));
    setStrokeScores((prev) => prev.slice(0, -1));
    setFeedback(null);
  };

  const handleEvaluateMemoryOrLive = () => {
    if (strokes.length === 0) {
      setFeedback({
        type: 'warn',
        text: L(
          g('اكتبي الحرف أولاً ثم اضغطي للتحقق.', 'اكتب الحرف أولاً ثم اضغط للتحقق.'),
          'Write the character first, then tap to check.'
        ),
      });
      return;
    }
    const evaluation = evaluateFullCharacter(
      strokes.map((s) => s.norm),
      activeStrokes,
      gender,
      lang,
      lastPointerType ?? undefined
    );
    setMemoryRevealed(true);
    setFeedback({
      type: evaluation.accuracy >= 65 ? 'success' : 'warn',
      text: L(
        `${evaluation.feedbackAr} (الدقة ${evaluation.accuracy}%)`,
        `${evaluation.feedbackAr} (${evaluation.accuracy}% accuracy)`
      ),
      accuracy: evaluation.accuracy,
    });
    if (mode !== 'live') {
      speakText(kana.char, getScriptSpeechLocale(kana.script));
    }
    onComplete?.({
      accuracy: evaluation.accuracy,
      strokesCount: strokes.length,
      dataUrl: exportSnapshot(),
      feedbackAr: evaluation.feedbackAr,
    });
  };

  // Compute directional arrow for active expected stroke in Trace mode
  const activeGuideStroke =
    mode === 'trace' && !isTraceComplete ? activeStrokes[currentExpectedIdx] : null;
  let arrowAngleDeg = 0;
  if (activeGuideStroke && activeGuideStroke.length >= 2) {
    const [x0, y0] = activeGuideStroke[0];
    const [x1, y1] = activeGuideStroke[1];
    arrowAngleDeg = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  }

  return (
    <div className="flex flex-col items-center w-full gap-2.5">
      {/* 1. Main Japanese Paper Writing Square (+ optional vertical progress rail on its left) */}
      <div
        dir="ltr"
        className="w-full flex items-stretch justify-center gap-2.5 sm:gap-3"
      >
        {leftRail && (
          <div dir={isEn ? 'ltr' : 'rtl'} className="shrink-0 flex">
            {leftRail}
          </div>
        )}
        <div
          ref={containerRef}
          className={`relative flex-1 min-w-0 ${
            compact
              ? 'max-w-[340px]'
              : leftRail
                ? 'max-w-[390px] sm:max-w-[400px]'
                : 'max-w-[420px]'
          } aspect-square bg-white rounded-3xl border-2 border-navy/15 shadow-sm overflow-hidden canvas-touch-lock`}
        >
        {/* Japanese Crosshair Calligraphy Grid (十字リーダー) */}
        {showGrid && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <rect
              x="4"
              y="4"
              width="92"
              height="92"
              rx="4"
              fill="none"
              stroke="#E2D6C5"
              strokeWidth="0.6"
            />
            <line
              x1="50"
              y1="4"
              x2="50"
              y2="96"
              stroke="#C83E37"
              strokeOpacity="0.22"
              strokeWidth="0.5"
              strokeDasharray="2.2 2.2"
            />
            <line
              x1="4"
              y1="50"
              x2="96"
              y2="50"
              stroke="#C83E37"
              strokeOpacity="0.22"
              strokeWidth="0.5"
              strokeDasharray="2.2 2.2"
            />
          </svg>
        )}

        {/* Crisp Canvas-2D Ghost Watermark — identical text engine & baseline to fontStrokeFitter for 0px drift */}
        <canvas
          ref={ghostCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Exact Medial-Axis Matched Stroke-Order Overlay (aligned 1:1 on 0..100 square) */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
        >
          {/* Progressive One-Stroke-at-a-Time Hints in Memory / Quiz Mode */}
          {mode === 'memory' &&
            revealedHintStrokes > 0 &&
            activeStrokes.slice(0, revealedHintStrokes).map((st, idx) => {
              const isLatestHint = idx === revealedHintStrokes - 1;
              let hintAngle = 0;
              if (st.length >= 2) {
                hintAngle = (Math.atan2(st[1][1] - st[0][1], st[1][0] - st[0][0]) * 180) / Math.PI;
              }
              return (
                <g key={`hint-${idx}-${revealedHintStrokes}`}>
                  <path
                    d={pointsToSmoothSvgPath(st)}
                    fill="none"
                    stroke={isLatestHint ? '#C83E37' : '#162447'}
                    strokeOpacity={isLatestHint ? 0.72 : 0.28}
                    strokeWidth={isLatestHint ? 2.8 : 1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={isLatestHint ? 'none' : '3 2.5'}
                    pathLength={100}
                    style={
                      isLatestHint
                        ? {
                            strokeDasharray: 100,
                            strokeDashoffset: 0,
                            animation: 'sumiStrokeDraw 0.75s ease-out forwards',
                          }
                        : undefined
                    }
                  />
                  {isLatestHint && (
                    <g
                      transform={`translate(${st[0][0]}, ${st[0][1]}) rotate(${hintAngle})`}
                    >
                      <path
                        d="M 5 0 L 11 0 M 8.5 -2.5 L 11.5 0 L 8.5 2.5"
                        fill="none"
                        stroke="#C83E37"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
                  <circle
                    cx={st[0][0]}
                    cy={st[0][1]}
                    r={isLatestHint ? '4.2' : '3.2'}
                    fill={isLatestHint ? '#C83E37' : '#162447'}
                    fillOpacity={isLatestHint ? 1 : 0.65}
                  />
                  <text
                    x={st[0][0]}
                    y={st[0][1] + (isLatestHint ? 1.5 : 1.2)}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={isLatestHint ? '4.5' : '3.6'}
                    fontWeight="700"
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}

          {/* Faint preview of remaining strokes in trace mode */}
          {mode === 'trace' &&
            showGlyphGuide &&
            activeStrokes.map((st, idx) => {
              if (idx < currentExpectedIdx) return null;
              const isCurrent = idx === currentExpectedIdx;
              return (
                <path
                  key={`guide-${idx}`}
                  d={pointsToSmoothSvgPath(st)}
                  fill="none"
                  stroke={isCurrent ? '#C83E37' : '#162447'}
                  strokeOpacity={isCurrent ? 0.55 : 0.14}
                  strokeWidth={isCurrent ? 2.4 : 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={isCurrent ? '3 2.5' : 'none'}
                />
              );
            })}

          {/* Animated stroke demonstration */}
          {animatingStrokeIdx !== null &&
            activeStrokes.map((st, idx) => {
              if (idx > animatingStrokeIdx) return null;
              const isPlaying = idx === animatingStrokeIdx;
              return (
                <path
                  key={`anim-${idx}-${animatingStrokeIdx}`}
                  d={pointsToSmoothSvgPath(st)}
                  fill="none"
                  stroke="#162447"
                  strokeWidth={isPlaying ? 4.2 : 3.2}
                  strokeOpacity={isPlaying ? 0.95 : 0.35}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={100}
                  style={
                    isPlaying
                      ? {
                          strokeDasharray: 100,
                          strokeDashoffset: 0,
                          animation: 'sumiStrokeDraw 0.85s ease-out forwards',
                        }
                      : undefined
                  }
                />
              );
            })}

          {/* Start Circle + Stroke Number + Direction Arrow for current stroke */}
          {activeGuideStroke && showGlyphGuide && animatingStrokeIdx === null && (
            <g>
              {/* Direction indicator line */}
              <g
                transform={`translate(${activeGuideStroke[0][0]}, ${activeGuideStroke[0][1]}) rotate(${arrowAngleDeg})`}
              >
                <path
                  d="M 5 0 L 11 0 M 8.5 -2.5 L 11.5 0 L 8.5 2.5"
                  fill="none"
                  stroke="#C83E37"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              {/* Numbered vermilion start dot */}
              <circle
                cx={activeGuideStroke[0][0]}
                cy={activeGuideStroke[0][1]}
                r="4.2"
                fill="#C83E37"
              />
              <text
                x={activeGuideStroke[0][0]}
                y={activeGuideStroke[0][1] + 1.5}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="4.6"
                fontWeight="700"
              >
                {currentExpectedIdx + 1}
              </text>
            </g>
          )}
        </svg>

        {/* Interactive High-DPI Drawing Canvas */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="absolute inset-0 w-full h-full cursor-crosshair canvas-touch-lock"
        />

        {/* Corner Stroke Counter Badge */}
        <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-1.5 bg-washi/90 backdrop-blur-xs border border-washi-border px-2.5 py-1 rounded-full text-[11px] font-medium text-navy">
          <span>
            {L('الخطوط:', 'Strokes:')} {strokes.length} / {activeStrokes.length}
          </span>
          {lastPointerType === 'pen' && (
            <span className="text-vermilion font-semibold">{L('• قلم', '• Pencil')}</span>
          )}
        </div>

        {/* Completion Seal Overlay (Trace mode) */}
        {isTraceComplete && feedback?.type === 'success' && (
          <div className="absolute bottom-3 left-3 pointer-events-none animate-fade-in">
            <div className="border-2 border-vermilion text-vermilion bg-white/95 px-2.5 py-1 rounded-lg font-jp-serif text-sm font-bold shadow-xs -rotate-3">
              {L('優 · متقن', '優 · Mastered')}
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Inline Stroke Animation Keyframe */}
      <style>{`
        @keyframes sumiStrokeDraw {
          from { stroke-dashoffset: 100; }
          to { stroke-dashoffset: 0; }
        }
      `}</style>

      {/* Coaching Feedback Banner */}
      {feedback && (
        <div
          className={`w-full ${
            compact ? 'max-w-[340px]' : 'max-w-[440px]'
          } flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-navy text-white border-navy'
              : 'bg-vermilion-soft text-vermilion-dark border-vermilion/30'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-washi" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-vermilion" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 2. Action Controls: Clear, Undo, Stroke Order (+ Memory/Free actions) */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-white border border-washi-border rounded-2xl px-3 py-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-washi/70 border border-washi-border text-xs sm:text-sm font-medium text-ink hover:bg-washi-deep transition"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{L('مسح', 'Clear')}</span>
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-washi/70 border border-washi-border text-xs sm:text-sm font-medium text-ink disabled:opacity-40 hover:bg-washi-deep transition"
          >
            <Undo2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{L('تراجع', 'Undo')}</span>
          </button>
          {mode !== 'live' && mode !== 'memory' && (
            <button
              type="button"
              onClick={playStrokeAnimation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy/10 text-navy border border-navy/15 text-xs sm:text-sm font-medium hover:bg-navy hover:text-white transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{L('حركة الخطوط', 'Stroke Order')}</span>
            </button>
          )}
          {mode === 'trace' && (
            <button
              type="button"
              onClick={() => setShowGlyphGuide((v) => !v)}
              title={
                showGlyphGuide
                  ? L('إخفاء الحرف الشفاف وخطوط التتبع للتدريب الغيبي', 'Hide faded character & trace guide')
                  : L('إظهار الحرف الشفاف وخطوط التتبع', 'Show faded character & trace guide')
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium transition ${
                showGlyphGuide
                  ? 'bg-washi/70 border-washi-border text-navy hover:bg-washi-deep'
                  : 'bg-vermilion-soft text-vermilion-dark border-vermilion/35 hover:bg-vermilion hover:text-white'
              }`}
            >
              {showGlyphGuide ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{L('إخفاء الدليل', 'Hide Guide')}</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{L('إظهار الدليل', 'Show Guide')}</span>
                </>
              )}
            </button>
          )}
        </div>

        {(mode === 'memory' || mode === 'live') && (
          <button
            type="button"
            onClick={handleEvaluateMemoryOrLive}
            disabled={strokes.length === 0}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-vermilion-dark disabled:opacity-45 transition"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{submitLabel || L('تحقق من كتابتي', 'Check Writing')}</span>
          </button>
        )}

        {mode === 'free' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGlyphGuide((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-washi/70 border border-washi-border text-xs font-medium text-navy hover:bg-washi-deep transition"
            >
              {showGlyphGuide
                ? L('إخفاء الحرف الشفاف', 'Hide Guide')
                : L('إظهار الحرف الشفاف', 'Show Guide')}
            </button>
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={() => {
                const evaluation = evaluateFullCharacter(
                  strokes.map((s) => s.norm),
                  activeStrokes,
                  gender,
                  lang,
                  lastPointerType ?? undefined
                );
                const snap = exportSnapshot();
                onComplete?.({
                  accuracy: evaluation.accuracy,
                  strokesCount: strokes.length,
                  dataUrl: snap,
                  feedbackAr: evaluation.feedbackAr,
                });
                handleClear();
                setFeedback({
                  type: 'success',
                  text: L(
                    `تم تقييم خطك (الدقة ${evaluation.accuracy}%) — الورقة جاهزة لمحاولة جديدة!`,
                    `Evaluated (${evaluation.accuracy}% accuracy) — sheet ready for a new try!`
                  ),
                });
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-navy text-white text-xs font-bold hover:bg-vermilion disabled:opacity-40 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{L('تقييم وورقة جديدة', 'Evaluate & Next Sheet')}</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Writing Tools Toolbar: Brush, Ink Colors, Apple Pencil Only & Grid */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-white border border-washi-border rounded-2xl px-3 py-2 shadow-xs">
        {/* Brush types */}
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'brush', icon: Feather, label: L('فرشاة', 'Brush') },
              { id: 'pen', icon: PenTool, label: L('حبر', 'Ink') },
              { id: 'pencil', icon: Pencil, label: L('رصاص', 'Pencil') },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = brush === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setBrush(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                  active
                    ? 'bg-navy text-white shadow-xs'
                    : 'text-ink-muted hover:bg-washi hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ink Colors */}
        <div className="flex items-center gap-2">
          {INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setInkColor(c.hex)}
              title={L(c.labelAr, c.labelEn)}
              className={`w-6 h-6 rounded-full border-2 transition ${
                inkColor === c.hex ? 'scale-110 ring-2 ring-offset-2 ring-navy/40' : 'opacity-75 hover:opacity-100'
              }`}
              style={{ backgroundColor: c.hex, borderColor: '#FFFFFF' }}
            />
          ))}
        </div>

        {/* iPad & Grid Helpers */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setApplePencilOnly((v) => !v)}
            title={L(
              'منع لمس راحة اليد — يستجيب لقلم الآيباد فقط',
              'Palm rejection — respond to Apple Pencil only'
            )}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition ${
              applePencilOnly
                ? 'bg-vermilion text-white border-vermilion'
                : 'bg-washi/60 text-ink-muted border-washi-border hover:text-ink'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {applePencilOnly
                ? L('قلم الآيباد فقط', 'Pencil Only')
                : L('قلم + لمس', 'Pen + Touch')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            title={L('إظهار/إخفاء شبكة التوازن اليابانية', 'Toggle Japanese guide grid')}
            className={`p-1.5 rounded-xl border transition ${
              showGrid
                ? 'bg-navy/10 text-navy border-navy/20'
                : 'text-ink-muted border-washi-border hover:text-ink'
            }`}
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
