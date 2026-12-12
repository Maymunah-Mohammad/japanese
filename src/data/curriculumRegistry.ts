import {
  KANA_GROUPS,
  KANA_LIST,
  HIRAGANA_COUNT,
  KATAKANA_COUNT,
  getScriptLanguage,
  type KanaChar,
  type KanaGroup,
  type LearningLang,
} from './kanaData';
import { KOREAN_GROUPS, KOREAN_CHARS } from './koreanData';
import { CHINESE_GROUPS, CHINESE_CHARS } from './chineseData';
import { TEXTBOOK_STROKES } from './textbookStrokes';

export const ALL_CURRICULUM_GROUPS: KanaGroup[] = [
  ...KANA_GROUPS,
  ...KOREAN_GROUPS,
  ...CHINESE_GROUPS,
];

export const ALL_CHARACTERS: KanaChar[] = [
  ...KANA_LIST,
  ...KOREAN_CHARS,
  ...CHINESE_CHARS,
].map((c) => {
  const exact = TEXTBOOK_STROKES[c.char];
  return exact ? { ...c, strokes: exact } : c;
});

export const CHAR_BY_GLYPH = new Map<string, KanaChar>(
  ALL_CHARACTERS.map((c) => [c.char, c])
);

export const KOREAN_CONSONANTS_COUNT = KOREAN_CHARS.filter(
  (c) => c.script === 'hangul_consonants'
).length;
export const KOREAN_VOWELS_COUNT = KOREAN_CHARS.filter(
  (c) => c.script === 'hangul_vowels'
).length;
export const HANZI_COUNT = CHINESE_CHARS.length;

export const COUNTS_BY_LANG: Record<LearningLang, number> = {
  ja: HIRAGANA_COUNT + KATAKANA_COUNT,
  ko: KOREAN_CHARS.length,
  zh: CHINESE_CHARS.length,
};

export function getGroupsForLang(lang: LearningLang): KanaGroup[] {
  return ALL_CURRICULUM_GROUPS.filter((g) => getScriptLanguage(g.script) === lang);
}

export function getCharsForLang(lang: LearningLang): KanaChar[] {
  return ALL_CHARACTERS.filter((c) => getScriptLanguage(c.script) === lang);
}
