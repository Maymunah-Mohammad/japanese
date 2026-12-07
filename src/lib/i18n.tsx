import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { KanaChar, KanaGroup } from '../data/kanaData';

export type AppLang = 'ar' | 'en';

interface LanguageContextValue {
  lang: AppLang;
  isEn: boolean;
  dir: 'rtl' | 'ltr';
  setLang: (next: AppLang) => void;
  toggleLang: () => void;
  /** Returns enText when lang === 'en', otherwise arText */
  L: (arText: string, enText: string) => string;
}

const STORAGE_KEY = 'sumi_app_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ar',
  isEn: false,
  dir: 'rtl',
  setLang: () => {},
  toggleLang: () => {},
  L: (ar) => ar,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLang>(() => {
    if (typeof window === 'undefined') return 'ar';
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title =
      lang === 'en' ? 'Sumi 墨 — Learn Japanese Writing' : 'سُومي 墨 — تعلم الكتابة اليابانية';
  }, [lang]);

  const setLang = (next: AppLang) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, next);
    }
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isEn: lang === 'en',
      dir: lang === 'en' ? 'ltr' : 'rtl',
      setLang,
      toggleLang: () => setLang(lang === 'en' ? 'ar' : 'en'),
      L: (arText: string, enText: string) => (lang === 'en' ? enText : arText),
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLang(): LanguageContextValue {
  return useContext(LanguageContext);
}

const RANK_EN_MAP: Record<string, string> = {
  'أستاذ السُومي': 'Sumi Sensei',
  'أستاذة السُومي': 'Sumi Sensei',
  'خطاط الدوجو': 'Dojo Calligrapher',
  'خطاطة الدوجو': 'Dojo Calligrapher',
  'كاتب متقن': 'Skilled Writer',
  'كاتبة متقنة': 'Skilled Writer',
  'متدرب الخط': 'Brush Apprentice',
  'متدربة الخط': 'Brush Apprentice',
  'مبتدئ الحبر': 'Ink Beginner',
  'مبتدئة الحبر': 'Ink Beginner',
};

export function localizeRankTitle(title: string, lang: AppLang): string {
  if (lang !== 'en') return title;
  return RANK_EN_MAP[title] ?? title;
}

const SEAL_TITLE_EN_MAP: Record<string, string> = {
  'ختم البداية': 'First Ink Seal',
  'إتقان حروف العلة': 'Vowels Mastered',
  'إتقان 5 حروف': '5 Kana Mastered',
  'دقة الفرشاة': 'Brush Precision',
  'كتابة من الذاكرة': 'Memory Writer',
  'مشارك الجلسة الحية': 'Live Dojo Member',
};

export function localizeSealTitle(title: string, lang: AppLang): string {
  if (lang !== 'en') return title;
  return SEAL_TITLE_EN_MAP[title] ?? title;
}

export function localizeBio(bio: string, lang: AppLang): string {
  if (lang !== 'en') return bio;
  if (bio === 'في رحلة هادئة لتعلم الكتابة اليابانية') {
    return 'On a calm journey learning Japanese writing';
  }
  return bio;
}

const EXAMPLE_EN_MAP: Record<string, string> = {
  'حُب': 'Love',
  'منزل': 'House',
  'بحر': 'Ocean',
  'محطة قطار': 'Train station',
  'شاي': 'Tea',
  'رياح': 'Wind',
  'شجرة': 'Tree',
  'سحابة': 'Cloud',
  'هذا الصباح': 'This morning',
  'صوت': 'Voice',
  'زهر الكرز': 'Cherry blossom',
  'أبيض': 'White',
  'حبر الخط': 'Calligraphy ink',
  'العالم': 'World',
  'سماء': 'Sky',
  'خيزران': 'Bamboo',
  'خريطة': 'Map',
  'قمر': 'Moon',
  'رسالة': 'Letter',
  'طائر': 'Bird',
  'صيف': 'Summer',
  'اليابان': 'Japan',
  'قماش': 'Cloth',
  'قطة': 'Cat',
  'مشروب': 'Drink',
  'زهرة': 'Flower',
  'ضوء': 'Light',
  'شتاء': 'Winter',
  'غرفة': 'Room',
  'نجمة': 'Star',
  'مدينة': 'Town',
  'ماء': 'Water',
  'قرية': 'Village',
  'عين': 'Eye',
  'غابة': 'Forest',
  'جبل': 'Mountain',
  'ثلج': 'Snow',
  'ليل': 'Night',
  'راحة': 'Comfort / Ease',
  'تفاحة': 'Apple',
  'غياب': 'Away from home',
  'تاريخ': 'History',
  'شمعة': 'Candle',
  'ورق الواشي': 'Washi paper',
  'يشرب الماء': 'To drink water',
  'كتاب': 'Book',
  'آيس كريم': 'Ice cream',
  'حبر': 'Ink',
  'صوف': 'Wool',
  'طاقة': 'Energy',
  'برتقال': 'Orange',
  'كاميرا': 'Camera',
  'مفتاح': 'Key',
  'صف دراسي': 'Class',
  'كعكة': 'Cake',
  'قهوة': 'Coffee',
  'سلطة': 'Salad',
  'قميص': 'Shirt',
  'رياضة': 'Sports',
  'سترة صوفية': 'Sweater',
  'أريكة': 'Sofa',
  'سيارة أجرة': 'Taxi',
  'جبن': 'Cheese',
  'جولة سياحية': 'Tour',
  'طاولة': 'Table',
  'طماطم': 'Tomato',
  'سكين': 'Knife',
  'أخبار': 'News',
  'نودلز': 'Noodles',
  'ربطة عنق': 'Necktie',
  'دفتر ملاحظات': 'Notebook',
  'قيثارة': 'Harp',
  'تلميح': 'Hint',
  'فرنسا': 'France',
  'خوذة': 'Helmet',
  'فندق': 'Hotel',
  'قناع': 'Mask',
  'حليب': 'Milk',
  'مزاج': 'Mood',
  'نموذج': 'Model',
  'نخلة': 'Palm tree',
  'فريد': 'Unique',
  'يوغا': 'Yoga',
  'راديو': 'Radio',
  'إيقاع': 'Rhythm',
  'قاعدة': 'Rule',
  'ليمون': 'Lemon',
  'روبوت': 'Robot',
  'عصير/نبيذ': 'Grape drink / Wine',
  'أداة نحوية نادرة بالكاتاكانا': 'Rare katakana particle',
  'قلم': 'Pen',
  'مدرسة': 'School',
  'بنك': 'Bank',
  'حالة': 'Condition',
  'بصحة ونشاط': 'Energetic / Healthy',
  'أرز / وجبة': 'Rice / Meal',
  'مجلة': 'Magazine',
  'وقت': 'Time',
  'فيل': 'Elephant',
  'جامعة': 'University',
  'نزيف أنف': 'Nosebleed',
  'يستمر': 'To continue',
  'هاتف': 'Telephone',
  'نافذة': 'Window',
  'حقيبة': 'Bag',
  'فن': 'Art',
  'عنب': 'Grapes',
  'دراسة': 'Study',
  'قبعة': 'Hat',
  'خبز': 'Bread',
  'قلم رصاص': 'Pencil',
  'تمبورا': 'Tempura',
  'جائع جداً': 'Very hungry',
  'نزهة مشياً': 'Stroll / Walk',
  'زجاج': 'Glass',
  'غيتار': 'Guitar',
  'كوب': 'Drinking glass',
  'لعبة': 'Game',
  'غولف': 'Golf',
  'بيتزا': 'Pizza',
  'عصير': 'Juice',
  'صفر': 'Zero',
  'منتجع': 'Resort',
  'رقص': 'Dance',
  'فطيرة كورية': 'Savory pancake',
  'ماء (تهجئة قديمة)': 'Water (classic spelling)',
  'تصميم': 'Design',
  'باب': 'Door',
  'حافلة': 'Bus',
  'فيديو': 'Video',
  'حذاء طويل': 'Boots',
  'سرير': 'Bed',
  'كرة': 'Ball',
  'بيانو': 'Piano',
  'مسبح': 'Swimming pool',
  'صندوق بريد': 'Postbox',
};

export function localizeExampleMeaning(arMeaning: string, lang: AppLang): string {
  if (lang !== 'en') return arMeaning;
  return EXAMPLE_EN_MAP[arMeaning] ?? arMeaning;
}

const GROUP_EN_MAP: Record<string, { title: string; subtitle: string }> = {
  'h-a': { title: 'The Five Vowels', subtitle: 'Foundation of Japanese pronunciation and all kana rows' },
  'h-ka': { title: 'K & G Row', subtitle: 'Basic K-row kana + voiced dakuten variants (が–ご)' },
  'h-sa': { title: 'S & Z Row', subtitle: 'Basic S-row kana + voiced dakuten variants (ざ–ぞ)' },
  'h-ta': { title: 'T & D Row', subtitle: 'Basic T-row kana + voiced dakuten variants (だ–ど)' },
  'h-na': { title: 'N Row', subtitle: 'Flowing characters with gentle curved strokes' },
  'h-ha': { title: 'H, B & P Row', subtitle: 'Basic H-row + dakuten (ば–ぼ) and handakuten (ぱ–ぽ)' },
  'h-ma': { title: 'M Row', subtitle: 'Balanced characters blending horizontal and curved lines' },
  'h-ya': { title: 'Y Row', subtitle: 'Three essential kana also used in compound sounds' },
  'h-ra': { title: 'R Row', subtitle: 'Soft Japanese tap sound between R and L' },
  'h-wa': { title: 'W Row & N', subtitle: 'Final characters completing the Hiragana chart' },

  'k-a': { title: 'Vowels — Katakana', subtitle: 'Crisp straight strokes and clean angular forms' },
  'k-ka': { title: 'K & G Row — Katakana', subtitle: 'Basic K-row + voiced dakuten variants (ガ–ゴ)' },
  'k-sa': { title: 'S & Z Row — Katakana', subtitle: 'Basic S-row + voiced dakuten variants (ザ–ゾ)' },
  'k-ta': { title: 'T & D Row — Katakana', subtitle: 'Basic T-row + voiced dakuten variants (ダ–ド)' },
  'k-na': { title: 'N Row — Katakana', subtitle: 'Compact angular forms written in quick strokes' },
  'k-ha': { title: 'H, B & P Row — Katakana', subtitle: 'Basic H-row + dakuten (バ–ボ) and handakuten (パ–ポ)' },
  'k-ma': { title: 'M Row — Katakana', subtitle: 'Practice balanced angles in マ and ム' },
  'k-ya': { title: 'Y Row — Katakana', subtitle: 'Three sharp, easy-to-recognize katakana' },
  'k-ra': { title: 'R Row — Katakana', subtitle: 'Watch the height of the first stroke in リ' },
  'k-wa': { title: 'W Row & N — Katakana', subtitle: 'Final characters completing the Katakana chart' },
};

export function localizeGroupTitle(group: KanaGroup, lang: AppLang): string {
  if (lang !== 'en') return group.titleAr;
  return GROUP_EN_MAP[group.id]?.title ?? group.titleAr;
}

export function localizeGroupSubtitle(group: KanaGroup, lang: AppLang): string {
  if (lang !== 'en') return group.subtitleAr;
  return GROUP_EN_MAP[group.id]?.subtitle ?? group.subtitleAr;
}

export function localizeKanaTip(kana: KanaChar, lang: AppLang): string {
  if (lang !== 'en') return kana.tipAr;
  if (kana.variant === 'dakuten' && kana.baseChar) {
    return `Write the base character ${kana.baseChar} first in its usual stroke order, then add the two short dakuten dashes (゛) in the upper-right corner from left to right.`;
  }
  if (kana.variant === 'handakuten' && kana.baseChar) {
    return `Write the base character ${kana.baseChar} first in its usual stroke order, then draw the small handakuten circle (゜) in the upper-right corner to produce the "${kana.romaji}" sound.`;
  }
  const strokeWord = kana.strokes.length === 1 ? '1 stroke' : `${kana.strokes.length} strokes`;
  return `Follow the numbered red dots in order (${strokeWord}) and keep balanced spacing inside the Japanese practice grid for "${kana.romaji}".`;
}

export function localizeGoalText(
  goal: { title: string; description: string; badgeName: string },
  lang: AppLang
): { title: string; description: string; badgeName: string } {
  if (lang !== 'en') return goal;
  if (goal.badgeName === 'ختم الحبر الجماعي') {
    return {
      title: 'Weekly Ink Challenge: 1,000 Hiragana Together',
      description:
        'Every Hiragana character you practice in Lessons or Live Sessions automatically contributes to this community goal.',
      badgeName: 'Community Ink Seal',
    };
  }
  if (goal.badgeName === 'ختم التوازن') {
    return {
      title: 'Calm Start Challenge: 300 High-Accuracy Drills',
      description:
        'A collaborative goal for beginners focusing on correct stroke order and graceful balance inside the Japanese square.',
      badgeName: 'Harmony Seal',
    };
  }
  if (goal.badgeName === 'ختم الفرشاة') {
    return {
      title: 'Katakana Season: 500 Brush Characters',
      description:
        'Explore Katakana characters used for modern loanwords together through calm, step-by-step drills.',
      badgeName: 'Brush Seal',
    };
  }
  return goal;
}
