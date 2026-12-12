import type { KanaChar, KanaScript, StrokePoint } from '../data/kanaData';

export type CalligraphyFontId = 'textbook' | 'serif' | 'modern';

export interface CalligraphyFontOption {
  id: CalligraphyFontId;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
}

/**
 * The 3 canonical East Asian script styles:
 * - textbook (教科書体 / Kyōkasho): authentic handwritten school textbook style
 * - serif (明朝体 / Mincho): classic editorial book typography
 * - modern (ゴシック体 / Rounded Gothic): clean modern rounded strokes
 */
export const CALLIGRAPHY_FONTS: CalligraphyFontOption[] = [
  {
    id: 'textbook',
    labelAr: 'مدرسي',
    labelEn: 'Textbook',
    descAr: 'خط مدرسي يدوي مطابق لطريقة الكتابة بالقلم (Klee One)',
    descEn: 'Authentic handwritten textbook style (Klee One)',
  },
  {
    id: 'serif',
    labelAr: 'طباعي',
    labelEn: 'Mincho',
    descAr: 'خط الكتب والطباعة الكلاسيكي (Noto Serif / Mincho)',
    descEn: 'Classic editorial book serif (Noto Serif / Mincho)',
  },
  {
    id: 'modern',
    labelAr: 'حديث',
    labelEn: 'Modern',
    descAr: 'خط حديث ناعم وواضح الأطراف (Zen Maru Gothic)',
    descEn: 'Clean modern rounded gothic (Zen Maru Gothic)',
  },
];

const STORAGE_KEY = 'sumi_calligraphy_font';

export function readStoredCalligraphyFont(): CalligraphyFontId {
  if (typeof window === 'undefined') return 'textbook';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'textbook' || saved === 'serif' || saved === 'modern') {
    return saved;
  }
  return 'textbook';
}

export function saveCalligraphyFont(id: CalligraphyFontId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // ignore storage errors
  }
}

export function getFontFamilyForScript(
  fontId: CalligraphyFontId,
  script: KanaScript
): string {
  const isKo = script === 'hangul_consonants' || script === 'hangul_vowels';
  const isZh = script === 'hanzi';

  switch (fontId) {
    case 'serif':
      if (isKo) return '"Gowun Batang", "Noto Serif KR", "Batang", serif';
      if (isZh) return '"Noto Serif JP", "Songti SC", "SimSun", serif';
      return '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", serif';
    case 'modern':
      if (isKo) return '"Gowun Dodum", "Apple SD Gothic Neo", sans-serif';
      if (isZh) return '"Zen Maru Gothic", "PingFang SC", "Hiragino Sans GB", sans-serif';
      return '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
    case 'textbook':
    default:
      if (isKo) return '"Gowun Dodum", "Klee One", "Apple SD Gothic Neo", sans-serif';
      if (isZh) return '"Klee One", "Kaiti SC", "STKaiti", serif';
      return '"Klee One", "Hiragino Kaku Gothic ProN", "Yu Mincho", serif';
  }
}

/**
 * Printed Mincho (Noto Serif JP) & Modern Gothic (Zen Maru Gothic) render き/ぎ and さ/ざ
 * with a continuous connected bottom loop (3 strokes for き, 2 strokes for さ), whereas
 * Textbook Kyōkasho (Klee One) renders them disconnected (4 strokes for き, 3 strokes for さ).
 */
function buildConnectedLoopStrokes(
  strokes: StrokePoint[][],
  spineIdx: number,
  bellyIdx: number
): StrokePoint[][] {
  const spine = strokes[spineIdx];
  const belly = strokes[bellyIdx];
  if (!spine || !belly) return strokes;

  // Keep spine up to its lower-right turn, bridge smoothly around the left into the belly curve
  const spineCut = spine.slice(0, Math.max(2, spine.length - 1));
  const turn = spineCut[spineCut.length - 1];
  const bellyStart = belly[0];
  const bridge: StrokePoint[] = [
    [Math.round(((turn[0] + bellyStart[0]) * 0.5 + 2) * 10) / 10, Math.round((turn[1] - 2.5) * 10) / 10],
    [Math.round((bellyStart[0] + 1.5) * 10) / 10, Math.round(((turn[1] + bellyStart[1]) * 0.5 - 1.5) * 10) / 10],
    [Math.round((bellyStart[0] - 3.5) * 10) / 10, Math.round((bellyStart[1] - 5.5) * 10) / 10],
  ];
  const merged: StrokePoint[] = [...spineCut, ...bridge, ...belly];

  const out: StrokePoint[][] = [];
  for (let i = 0; i < strokes.length; i++) {
    if (i === spineIdx) {
      out.push(merged);
    } else if (i === bellyIdx) {
      continue;
    } else {
      out.push(strokes[i]);
    }
  }
  return out;
}

/**
 * Returns stroke-order paths tailored specifically to the active font ghost's structure
 * (e.g., connected printed loops on き/ぎ/さ/ざ in Mincho & Modern vs disconnected in Textbook).
 */
export function getStrokesForFont(
  kana: KanaChar,
  fontId: CalligraphyFontId
): StrokePoint[][] {
  if (fontId === 'serif' || fontId === 'modern') {
    if ((kana.char === 'き' || kana.char === 'ぎ') && kana.strokes.length >= 4) {
      return buildConnectedLoopStrokes(kana.strokes, 2, 3);
    }
    if ((kana.char === 'さ' || kana.char === 'ざ') && kana.strokes.length >= 3) {
      return buildConnectedLoopStrokes(kana.strokes, 1, 2);
    }
  }
  return kana.strokes;
}
