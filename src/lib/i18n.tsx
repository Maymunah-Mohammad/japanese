import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { KanaChar, KanaGroup } from '../data/kanaData';
import {
  CHINESE_HSK1_EXTRA_EN_MEANINGS,
  CHINESE_HSK1_EXTRA_EXAMPLE_EN,
} from '../data/chineseHsk1Extra';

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
  // Korean & Chinese examples
  'رامن': 'Ramen',
  'فراولة': 'Strawberry',
  'أرز': 'Rice',
  'حساء كوري': 'Korean stew',
  'أرنب': 'Rabbit',
  'صباح': 'Morning',
  'بيسبول': 'Baseball',
  'أم': 'Mother',
  'اسم': 'Name',
  'كلب': 'Dog',
  'قصة / حديث': 'Story / Talk',
  'جميل': 'Pretty / Beautiful',
  'اليوم': 'Today',
  'طبخ': 'Cooking',
  'مظلة': 'Umbrella',
  'موسيقى': 'Music',
  'فاكهة': 'Fruit',
  'لماذا': 'Why',
  'خارج البلاد': 'Abroad',
  'وون (العملة الكورية)': 'Korean Won',
  'زفاف': 'Wedding',
  'فوق / أعلى': 'Up / Above',
  'كرسي': 'Chair',
  'واحد': 'One',
  'فبراير': 'February',
  'ثلاثة أيام': 'Three days',
  'الفصول الأربعة': 'Four seasons',
  'مايو': 'May',
  'الساعة السادسة': 'Six o’clock',
  'سبعة أيام': 'Seven days',
  'أغسطس': 'August',
  'سبتمبر': 'September',
  'عشر دقائق': 'Ten minutes',
  'عيد ميلاد': 'Birthday',
  'القمر': 'The moon',
  'الجبال والمياه': 'Mountains & waters',
  'قطار': 'Train',
  'أشجار': 'Trees',
  'أرض': 'Land / Earth',
  'شخص بالغ': 'Adult',
  'مدخل': 'Entrance',
  'هاتف محمول': 'Mobile phone',
  'هدف': 'Goal / Purpose',
  'سعيد': 'Happy',
  'ابنة': 'Daughter',
  'ابن': 'Son',
  'ملك': 'King',
  'ساعة زمنية': 'Hour',
  'صباحاً': 'Morning (AM)',
  'بعد الظهر': 'Afternoon (PM)',
  'الصين': 'China',
  'الجانب الأيسر': 'Left side',
  'الجانب الأيمن': 'Right side',
  'يفتح الباب': 'Open the door',
  'مرحباً': 'Hello',
  'هواية': 'Hobby',
  'طالب': 'Student',
  'معلم (يُستخدم مع 学生)': 'Teacher',
  'يقرأ كتاباً': 'Read a book',
  'صديق': 'Friend',
  'أفراد العائلة': 'Family members',
  'سيارة': 'Car',
  'نحن': 'We / Us',
  'هم': 'They / Them',
  'ليس جيداً': 'Not good',
  'نعم': 'Yes',
  'لا يوجد': 'Not have / None',
  'يعود': 'Come back',
  'يرجع': 'Go back',
  ...CHINESE_HSK1_EXTRA_EXAMPLE_EN,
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

  // Korean Hangul groups
  'ko-c1': { title: 'Basic Consonants 1 & Tense', subtitle: 'First 5 consonants (ㄱ–ㅁ) + double/tense (ㄲ, ㄸ)' },
  'ko-c2': { title: 'Basic Consonants 2 & Tense', subtitle: 'Common consonants (ㅂ–ㅊ) + double/tense (ㅃ, ㅆ, ㅉ)' },
  'ko-c3': { title: 'Aspirated Consonants', subtitle: 'Four strong-breath consonants (ㅋ, ㅌ, ㅍ, ㅎ)' },
  'ko-v1': { title: 'Vertical & Compound Vowels', subtitle: 'Vertical vowels (ㅏ–ㅣ) + compound forms (ㅐ–ㅖ)' },
  'ko-v2': { title: 'Horizontal Vowels', subtitle: 'Five symmetric horizontal vowels (ㅗ–ㅡ)' },
  'ko-v3': { title: 'Diphthong Vowels', subtitle: 'Combined w-sound & glide vowels (ㅘ–ㅢ)' },

  // Chinese Hanzi HSK 1 groups
  'zh-numbers': { title: 'Chinese Numbers (1–10)', subtitle: 'Cleanest Hanzi strokes to master balance & line order' },
  'zh-nature': { title: 'Nature & Elements', subtitle: 'Pictographic radicals shared across Chinese & Japanese' },
  'zh-people': { title: 'People & Family', subtitle: 'Essential radicals for people, senses, and family' },
  'zh-direction': { title: 'Size & Directions', subtitle: 'Everyday spatial and descriptive HSK 1 characters' },
  'zh-daily': { title: 'Daily Life & Study', subtitle: 'High-frequency HSK 1 characters for everyday words' },
  'zh-common': { title: 'Pronouns & Core Verbs', subtitle: 'Key characters to start building Chinese sentences' },
  'zh-pronouns': { title: 'Pronouns & Questions', subtitle: 'Core HSK 1 pronouns and question words (who, what, where)' },
  'zh-particles': { title: 'Grammar Particles & Modifiers', subtitle: 'Essential particles for sentences, questions, and negation' },
  'zh-time': { title: 'Time, Days & Hours', subtitle: 'Today, yesterday, tomorrow, hours, and minutes' },
  'zh-calendar': { title: 'Calendar, Age & Quantities', subtitle: 'Days of the week, age, zero, many, and few' },
  'zh-family': { title: 'Family, Titles & Professions', subtitle: 'Parents, friends, teachers, classmates, and doctors' },
  'zh-courtesy': { title: 'Greetings & Politeness', subtitle: 'Thanking, apologizing, welcoming, and saying goodbye' },
  'zh-verbs1': { title: 'Communication & Study Verbs', subtitle: 'See, listen, speak, read, write, and meet' },
  'zh-verbs2': { title: 'Daily Action Verbs', subtitle: 'Work, sit, live, return, exit, open, call, and buy' },
  'zh-modals': { title: 'Modals & Feelings', subtitle: 'Ability, wishes, joy, sleep, and asking how things are' },
  'zh-food': { title: 'Food, Drink & Dining', subtitle: 'Eating, drinking, tea, rice, apples, cups, and restaurants' },
  'zh-places': { title: 'Places & Institutions', subtitle: 'Countries, cities, schools, hospitals, shops, and stations' },
  'zh-position': { title: 'Positions, Weather & Pets', subtitle: 'Front, back, east, west, cold, hot, rain, dogs, and cats' },
  'zh-tech': { title: 'Home, Tech & Clothing', subtitle: 'Computers, TV, movies, phones, furniture, and clothes' },
  'zh-travel': { title: 'Travel, Language & Money', subtitle: 'Planes, taxis, money, Chinese language, beauty, and names' },
};

export function localizeGroupTitle(group: KanaGroup, lang: AppLang): string {
  if (lang !== 'en') return group.titleAr;
  return GROUP_EN_MAP[group.id]?.title ?? group.titleAr;
}

export function localizeGroupSubtitle(group: KanaGroup, lang: AppLang): string {
  if (lang !== 'en') return group.subtitleAr;
  return GROUP_EN_MAP[group.id]?.subtitle ?? group.subtitleAr;
}

export const HANZI_ENGLISH_MEANINGS: Record<string, string> = {
  '一': 'One', '二': 'Two', '三': 'Three', '四': 'Four', '五': 'Five',
  '六': 'Six', '七': 'Seven', '八': 'Eight', '九': 'Nine', '十': 'Ten',
  '日': 'Sun / Day', '月': 'Moon / Month', '山': 'Mountain', '水': 'Water',
  '火': 'Fire', '木': 'Tree / Wood', '土': 'Earth / Soil', '天': 'Sky / Day',
  '人': 'Person', '口': 'Mouth', '手': 'Hand', '目': 'Eye', '心': 'Heart',
  '女': 'Woman', '子': 'Child', '王': 'King',
  '大': 'Big', '小': 'Small', '上': 'Up / Above', '下': 'Down / Below',
  '中': 'Middle / China', '左': 'Left', '右': 'Right', '门': 'Door / Gate',
  '好': 'Good', '爱': 'Love', '学': 'Study / Learn', '生': 'Life / Birth',
  '书': 'Book', '友': 'Friend', '家': 'Home / Family', '车': 'Car / Vehicle',
  '你': 'You', '我': 'I / Me', '他': 'He / Him', '不': 'Not / No',
  '是': 'To be / Yes', '有': 'Have / Exist', '来': 'Come', '去': 'Go',
  ...CHINESE_HSK1_EXTRA_EN_MEANINGS,
};

export function localizeKanaTip(kana: KanaChar, lang: AppLang): string {
  if (lang !== 'en') return kana.tipAr;
  if (kana.variant === 'dakuten' && kana.baseChar) {
    return `Write the base character ${kana.baseChar} first in its usual stroke order, then add the two short dakuten dashes (゛) in the upper-right corner from left to right.`;
  }
  if (kana.variant === 'handakuten' && kana.baseChar) {
    return `Write the base character ${kana.baseChar} first in its usual stroke order, then draw the small handakuten circle (゜) in the upper-right corner to produce the "${kana.romaji}" sound.`;
  }
  if (kana.variant === 'tense' && kana.baseChar) {
    return `Draw the base Hangul consonant ${kana.baseChar} twice side-by-side with balanced width for the tense "${kana.romaji}" sound.`;
  }
  if (kana.script === 'hanzi') {
    const meaning = HANZI_ENGLISH_MEANINGS[kana.char];
    const strokeWord = kana.strokes.length === 1 ? '1 stroke' : `${kana.strokes.length} strokes`;
    return `Follow standard Chinese stroke order (top-to-bottom, left-to-right) in ${strokeWord} for "${kana.romaji}"${meaning ? ` (${meaning})` : ''}.`;
  }
  const strokeWord = kana.strokes.length === 1 ? '1 stroke' : `${kana.strokes.length} strokes`;
  return `Follow the numbered red dots in order (${strokeWord}) and keep balanced spacing inside the practice grid for "${kana.romaji}".`;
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
