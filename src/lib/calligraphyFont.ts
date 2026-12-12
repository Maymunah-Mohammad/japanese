import type { KanaScript } from '../data/kanaData';

export type CalligraphyFontId = 'textbook' | 'serif' | 'brush' | 'modern';

export interface CalligraphyFontOption {
  id: CalligraphyFontId;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
}

export const CALLIGRAPHY_FONTS: CalligraphyFontOption[] = [
  {
    id: 'textbook',
    labelAr: 'مدرسي',
    labelEn: 'Textbook',
    descAr: 'خط مدرسي طبيعي قريب من الكتابة باليد (Klee One)',
    descEn: 'Natural handwritten textbook style (Klee One)',
  },
  {
    id: 'serif',
    labelAr: 'طباعي',
    labelEn: 'Mincho',
    descAr: 'خط الكتب والطباعة الكلاسيكي (Mincho / Serif)',
    descEn: 'Classic editorial book serif (Mincho)',
  },
  {
    id: 'brush',
    labelAr: 'فرشاة',
    labelEn: 'Brush',
    descAr: 'خط الفرشاة الفنية التقليدية (Sumi Brush)',
    descEn: 'Expressive traditional brush calligraphy',
  },
  {
    id: 'modern',
    labelAr: 'حديث',
    labelEn: 'Modern',
    descAr: 'خط حديث ناعم وواضح الأطراف (Zen Maru)',
    descEn: 'Clean modern rounded strokes (Zen Maru)',
  },
];

const STORAGE_KEY = 'sumi_calligraphy_font';

export function readStoredCalligraphyFont(): CalligraphyFontId {
  if (typeof window === 'undefined') return 'textbook';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'textbook' || saved === 'serif' || saved === 'brush' || saved === 'modern') {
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
    case 'brush':
      if (isKo) return '"Nanum Brush Script", "Gowun Batang", cursive';
      if (isZh) return '"Ma Shan Zheng", "Yuji Syuku", "Kaiti SC", cursive';
      return '"Yuji Syuku", "Klee One", "Hiragino Mincho ProN", serif';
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
