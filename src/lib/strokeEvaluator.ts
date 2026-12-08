import type { StrokePoint } from '../data/kanaData';
import type { UserGender } from './api';

export interface StrokeCheckResult {
  passed: boolean;
  score: number;
  feedbackAr: string;
  directionError?: boolean;
}

function dist(a: StrokePoint, b: StrokePoint): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function polylineLength(pts: StrokePoint[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += dist(pts[i - 1], pts[i]);
  }
  return len;
}

/** Resample a polyline to N evenly spaced points */
export function resamplePolyline(pts: StrokePoint[], n = 20): StrokePoint[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => pts[0]);

  const totalLen = polylineLength(pts);
  if (totalLen < 0.001) return Array.from({ length: n }, () => pts[0]);

  const step = totalLen / (n - 1);
  const resampled: StrokePoint[] = [pts[0]];
  let acc = 0;
  let prev = pts[0];

  for (let i = 1; i < pts.length; i++) {
    let curr = pts[i];
    let segLen = dist(prev, curr);
    while (acc + segLen >= step && resampled.length < n) {
      const t = (step - acc) / segLen;
      const nx = prev[0] + t * (curr[0] - prev[0]);
      const ny = prev[1] + t * (curr[1] - prev[1]);
      const newPt: StrokePoint = [nx, ny];
      resampled.push(newPt);
      prev = newPt;
      segLen = dist(prev, curr);
      acc = 0;
    }
    acc += segLen;
    prev = curr;
  }

  while (resampled.length < n) {
    resampled.push(pts[pts.length - 1]);
  }
  return resampled;
}

/**
 * Samples the EXACT quadratic Bézier curve rendered by pointsToSmoothSvgPath()
 * so pinpoint Apple Pencil tracing along curved guides aligns 1:1 with scoring.
 */
export function sampleSmoothStroke(pts: StrokePoint[], segmentsPerCurve = 6): StrokePoint[] {
  if (pts.length <= 2) return pts;
  const out: StrokePoint[] = [pts[0]];
  let currStart: StrokePoint = pts[0];

  for (let i = 1; i < pts.length - 1; i++) {
    const ctrl = pts[i];
    const mid: StrokePoint = [
      (pts[i][0] + pts[i + 1][0]) / 2,
      (pts[i][1] + pts[i + 1][1]) / 2,
    ];
    for (let s = 1; s <= segmentsPerCurve; s++) {
      const t = s / segmentsPerCurve;
      const omt = 1 - t;
      const x = omt * omt * currStart[0] + 2 * omt * t * ctrl[0] + t * t * mid[0];
      const y = omt * omt * currStart[1] + 2 * omt * t * ctrl[1] + t * t * mid[1];
      out.push([x, y]);
    }
    currStart = mid;
  }

  out.push(pts[pts.length - 1]);
  return out;
}

/** Gentle 3-point smoothing pass to eliminate high-frequency 240Hz Apple Pencil glass micro-jitter */
function smoothDrawnStroke(pts: StrokePoint[]): StrokePoint[] {
  if (pts.length <= 3) return pts;
  const out: StrokePoint[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    out.push([
      pts[i - 1][0] * 0.25 + pts[i][0] * 0.5 + pts[i + 1][0] * 0.25,
      pts[i - 1][1] * 0.25 + pts[i][1] * 0.5 + pts[i + 1][1] * 0.25,
    ]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Average bidirectional nearest-point distance between two resampled curves */
function meanCurveDistance(a: StrokePoint[], b: StrokePoint[]): number {
  let sumA = 0;
  for (const pa of a) {
    let best = Infinity;
    for (const pb of b) {
      const d = dist(pa, pb);
      if (d < best) best = d;
    }
    sumA += best;
  }
  let sumB = 0;
  for (const pb of b) {
    let best = Infinity;
    for (const pa of a) {
      const d = dist(pb, pa);
      if (d < best) best = d;
    }
    sumB += best;
  }
  return (sumA / a.length + sumB / b.length) / 2;
}

/**
 * Evaluates a single drawn stroke (normalized to 0..100) against the expected reference stroke.
 * Checks start point, stroke length coverage, direction (prevents backwards strokes!), and overall shape proximity.
 */
export function evaluateSingleStroke(
  drawnNorm: StrokePoint[],
  expectedNorm: StrokePoint[],
  lenient = false,
  minPassScore?: number,
  gender: UserGender = 'female',
  lang: 'ar' | 'en' = 'ar',
  pointerType?: string
): StrokeCheckResult {
  const g = (f: string, m: string) => (gender === 'male' ? m : f);
  const en = lang === 'en';
  const isStylus = pointerType === 'pen';

  if (drawnNorm.length < 2) {
    return {
      passed: false,
      score: 15,
      feedbackAr: en
        ? 'Stroke too short — glide your pen smoothly along the guide path.'
        : g(
            'الخط قصير جداً — اسحبي القلم بوضوح على طول المسار.',
            'الخط قصير جداً — اسحب القلم بوضوح على طول المسار.'
          ),
    };
  }

  // Smooth high-frequency Apple Pencil jitter & evaluate against the exact rendered smooth guide curve
  const cleanedDrawn = isStylus ? smoothDrawnStroke(smoothDrawnStroke(drawnNorm)) : smoothDrawnStroke(drawnNorm);
  const smoothExpected = sampleSmoothStroke(expectedNorm, 6);

  const N = 24;
  const userResampled = resamplePolyline(cleanedDrawn, N);
  const targetResampled = resamplePolyline(smoothExpected, N);
  const drawnLen = polylineLength(cleanedDrawn);
  const expectedLen = polylineLength(smoothExpected);

  // Average pointwise distance in forward vs reversed direction
  let forwardErr = 0;
  let reverseErr = 0;
  for (let i = 0; i < N; i++) {
    forwardErr += dist(userResampled[i], targetResampled[i]);
    reverseErr += dist(userResampled[i], targetResampled[N - 1 - i]);
  }
  forwardErr /= N;
  reverseErr /= N;

  const startDist = dist(userResampled[0], targetResampled[0]);
  const endDist = dist(userResampled[N - 1], targetResampled[N - 1]);
  const isClosedLoop =
    expectedNorm.length >= 5 &&
    dist(expectedNorm[0], expectedNorm[expectedNorm.length - 1]) < 4;

  // Detect backwards stroke (skip for closed loops like the small handakuten circle ゜)
  if (!isClosedLoop && reverseErr + 5 < forwardErr && startDist > 14) {
    return {
      passed: false,
      score: 30,
      directionError: true,
      feedbackAr: en
        ? 'Wrong stroke direction! Start at the numbered red dot and follow the arrow.'
        : g(
            'اتجاه الخط معكوس! ابدئي من النقطة الحمراء المرقمة واتبعي اتجاه السهم.',
            'اتجاه الخط معكوس! ابدأ من النقطة الحمراء المرقمة واتبع اتجاه السهم.'
          ),
    };
  }

  // Detect incomplete / way-too-short stroke
  const minLengthRatio = isStylus ? 0.54 : 0.58;
  if (!lenient && expectedLen > 12 && drawnLen < expectedLen * minLengthRatio) {
    const partialScore = Math.max(25, Math.min(74, Math.round((drawnLen / expectedLen) * 100)));
    return {
      passed: false,
      score: partialScore,
      feedbackAr: en
        ? `Accuracy ${partialScore}% — continue drawing to the end of the dotted path.`
        : g(
            `الدقة ${partialScore}% — أكملي رسم الخط حتى نهاية المسار المنقّط.`,
            `الدقة ${partialScore}% — أكمل رسم الخط حتى نهاية المسار المنقّط.`
          ),
    };
  }

  // Blend true geometric curve proximity with directional order error so pinpoint Apple Pencil tracing
  // along curved bends isn't unfairly penalized for natural speed/taper variations
  const orderedErr = isClosedLoop ? Math.min(forwardErr, reverseErr) : forwardErr;
  const curveErr = meanCurveDistance(userResampled, targetResampled);
  const blendedErr = curveErr * 0.6 + orderedErr * 0.4;

  // Comfortable channel dead-zone: staying within the guide channel width feels effortless for Apple Pencil
  const deadZone = isStylus ? 1.5 : 0.9;
  const adjustedErr = Math.max(0, blendedErr - deadZone);

  const isComplexLoop = isClosedLoop || expectedNorm.length >= 5 || expectedLen > 82;
  let tolerance = lenient ? 1.25 : isComplexLoop ? 1.18 : 1.04;
  if (isStylus) {
    tolerance *= 1.12;
  }

  const shapePenalty = (adjustedErr / tolerance) * 2.05;
  const anchorExcess = Math.max(0, (startDist + endDist) / 2 - (isStylus ? 2.6 : 1.6));
  const anchorPenalty = isClosedLoop ? 0 : (anchorExcess / tolerance) * 0.58;
  const rawScore = Math.max(10, Math.min(100, Math.round(101 - shapePenalty - anchorPenalty)));

  const passThreshold = minPassScore ?? (lenient ? 52 : 90);
  if (rawScore >= passThreshold) {
    const praise = en
      ? rawScore >= 95
        ? `Graceful, balanced stroke! (${rawScore}%)`
        : `Great! ${rawScore}% accuracy — move to the next stroke.`
      : rawScore >= 95
        ? `خط متقن ومتوازن جداً! (${rawScore}%)`
        : g(
            `ممتاز! دقة الخط ${rawScore}% — استمري للخط التالي.`,
            `ممتاز! دقة الخط ${rawScore}% — استمر للخط التالي.`
          );
    return { passed: true, score: rawScore, feedbackAr: praise };
  }

  if (startDist > 18) {
    return {
      passed: false,
      score: rawScore,
      feedbackAr: en
        ? `Accuracy ${rawScore}% (need ${passThreshold}%+) — start closer to the numbered red dot.`
        : g(
            `الدقة ${rawScore}% (المطلوب ${passThreshold}%+) — ابدئي من النقطة الحمراء المرقمة بدقة أكبر.`,
            `الدقة ${rawScore}% (المطلوب ${passThreshold}%+) — ابدأ من النقطة الحمراء المرقمة بدقة أكبر.`
          ),
    };
  }

  return {
    passed: false,
    score: rawScore,
    feedbackAr: en
      ? `Accuracy ${rawScore}% (need ${passThreshold}%+) — trace the dotted guide more closely.`
      : g(
          `الدقة ${rawScore}% (المطلوب ${passThreshold}%+) — تتبّعي المسار المنقّط بدقة أعلى للانتقال.`,
          `الدقة ${rawScore}% (المطلوب ${passThreshold}%+) — تتبّع المسار المنقّط بدقة أعلى للانتقال.`
        ),
  };
}

/**
 * Evaluates a complete character written from memory or in a live event round.
 * Compares all drawn strokes against the character's expected strokes (tolerant of slight offset/scale).
 */
export function evaluateFullCharacter(
  drawnStrokes: StrokePoint[][],
  expectedStrokes: StrokePoint[][],
  gender: UserGender = 'female',
  lang: 'ar' | 'en' = 'ar',
  pointerType?: string
): { accuracy: number; feedbackAr: string } {
  const g = (f: string, m: string) => (gender === 'male' ? m : f);
  const en = lang === 'en';
  if (drawnStrokes.length === 0) {
    return { accuracy: 0, feedbackAr: en ? 'No strokes drawn yet.' : 'لم يتم رسم أي خط بعد.' };
  }

  // Normalize user's overall bounding box slightly toward center so good handwriting written slightly off-center still scores fairly
  const allPts = drawnStrokes.flat();
  const minX = Math.min(...allPts.map((p) => p[0]));
  const maxX = Math.max(...allPts.map((p) => p[0]));
  const minY = Math.min(...allPts.map((p) => p[1]));
  const maxY = Math.max(...allPts.map((p) => p[1]));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const expPts = expectedStrokes.flat();
  const eMinX = Math.min(...expPts.map((p) => p[0]));
  const eMaxX = Math.max(...expPts.map((p) => p[0]));
  const eMinY = Math.min(...expPts.map((p) => p[1]));
  const eMaxY = Math.max(...expPts.map((p) => p[1]));
  const ecx = (eMinX + eMaxX) / 2;
  const ecy = (eMinY + eMaxY) / 2;

  // Softly blend 45% toward expected center to forgive small margins while keeping proportions honest
  const shiftX = (ecx - cx) * 0.45;
  const shiftY = (ecy - cy) * 0.45;

  const adjustedDrawn = drawnStrokes.map((s) =>
    s.map(([x, y]): StrokePoint => [x + shiftX, y + shiftY])
  );

  const count = Math.min(adjustedDrawn.length, expectedStrokes.length);
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const res = evaluateSingleStroke(
      adjustedDrawn[i],
      expectedStrokes[i],
      true,
      undefined,
      gender,
      lang,
      pointerType
    );
    sum += res.score;
  }

  const avgStrokeScore = count > 0 ? sum / count : 0;
  const strokeCountDiff = Math.abs(drawnStrokes.length - expectedStrokes.length);
  const countPenalty = strokeCountDiff * 14;
  const finalAccuracy = Math.max(15, Math.min(99, Math.round(avgStrokeScore - countPenalty)));

  let feedbackAr = en
    ? 'Good attempt! Review the stroke order and try again.'
    : g(
        'محاولة جيدة! شاهدي ترتيب الخطوط وجرّبي مرة أخرى.',
        'محاولة جيدة! شاهد ترتيب الخطوط وجرّب مرة أخرى.'
      );
  if (strokeCountDiff > 0) {
    feedbackAr = en
      ? `Expected ${expectedStrokes.length} strokes, but you drew ${drawnStrokes.length}.`
      : g(
          `عدد الخطوط المتوقع هو ${expectedStrokes.length} بينما رسمتِ ${drawnStrokes.length}.`,
          `عدد الخطوط المتوقع هو ${expectedStrokes.length} بينما رسمت ${drawnStrokes.length}.`
        );
  } else if (finalAccuracy >= 88) {
    feedbackAr = en
      ? 'Beautiful, well-balanced writing from memory!'
      : 'كتابة رائعة ومتزنة من الذاكرة!';
  } else if (finalAccuracy >= 72) {
    feedbackAr = en
      ? 'Very nice! Clear shape and stroke balance.'
      : 'جميل جداً! شكل الحرف وترتيب خطوطه واضحان.';
  }

  return { accuracy: finalAccuracy, feedbackAr };
}

/** Plays pronunciation using browser Web Speech API (supports Japanese, Korean, and Mandarin Chinese) */
export function speakText(
  text: string,
  locale: 'ja-JP' | 'ko-KR' | 'zh-CN' = 'ja-JP'
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = locale;
    utter.rate = 0.85;
    const prefix = locale.slice(0, 2).toLowerCase();
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matchedVoice) utter.voice = matchedVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

/** Plays Japanese pronunciation using browser Web Speech API */
export function speakJapanese(text: string): void {
  speakText(text, 'ja-JP');
}
