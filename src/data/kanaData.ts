export type LearningLang = 'ja' | 'ko' | 'zh';

export type KanaScript =
  | 'hiragana'
  | 'katakana'
  | 'hangul_consonants'
  | 'hangul_vowels'
  | 'hanzi';

export type KanaVariant =
  | 'basic'
  | 'dakuten'
  | 'handakuten'
  | 'tense'
  | 'compound'
  | 'radical'
  | 'hsk1';

export type StrokePoint = [number, number];

export function getScriptLanguage(script: KanaScript): LearningLang {
  if (script === 'hangul_consonants' || script === 'hangul_vowels') return 'ko';
  if (script === 'hanzi') return 'zh';
  return 'ja';
}

export function getScriptSpeechLocale(script: KanaScript): 'ja-JP' | 'ko-KR' | 'zh-CN' {
  const lang = getScriptLanguage(script);
  if (lang === 'ko') return 'ko-KR';
  if (lang === 'zh') return 'zh-CN';
  return 'ja-JP';
}

export interface KanaChar {
  char: string;
  romaji: string;
  arabic: string;
  script: KanaScript;
  groupId: string;
  variant: KanaVariant;
  baseChar?: string;
  tipAr: string;
  example: {
    jp: string;
    romaji: string;
    ar: string;
  };
  /** Ordered stroke polylines in a 0..100 coordinate grid following textbook stroke order */
  strokes: StrokePoint[][];
}

export function getKanaVariantMeta(
  variant: KanaVariant = 'basic',
  lang: 'ar' | 'en' = 'ar'
): {
  shortLabel: string;
  fullLabel: string;
  pillClass: string;
} {
  const en = lang === 'en';
  switch (variant) {
    case 'dakuten':
      return {
        shortLabel: en ? 'Dakuten ゛' : 'مشتق ゛',
        fullLabel: en ? 'Derived · Dakuten (゛)' : 'مشتق · داكوتين (゛)',
        pillClass: 'bg-vermilion-soft text-vermilion-dark border-vermilion/30',
      };
    case 'handakuten':
      return {
        shortLabel: en ? 'Handakuten ゜' : 'مشتق ゜',
        fullLabel: en ? 'Derived · Handakuten (゜)' : 'مشتق · هانداكوتين (゜)',
        pillClass: 'bg-amber-50 text-amber-900 border-amber-300/80',
      };
    case 'tense':
      return {
        shortLabel: en ? 'Tense' : 'مشدّد',
        fullLabel: en ? 'Double / Tense Consonant' : 'ساكن مشدّد (مضاعف)',
        pillClass: 'bg-vermilion-soft text-vermilion-dark border-vermilion/30',
      };
    case 'compound':
      return {
        shortLabel: en ? 'Compound' : 'مركّب',
        fullLabel: en ? 'Compound Vowel' : 'حرف علة مركّب',
        pillClass: 'bg-amber-50 text-amber-900 border-amber-300/80',
      };
    case 'radical':
      return {
        shortLabel: en ? 'Radical' : 'جذر أساسي',
        fullLabel: en ? 'Core Radical · HSK 1' : 'جذر أساسي · HSK 1',
        pillClass: 'bg-navy/10 text-navy border-navy/20',
      };
    case 'hsk1':
      return {
        shortLabel: en ? 'HSK 1' : 'أساسي · HSK 1',
        fullLabel: en ? 'Essential Hanzi · HSK 1' : 'رمز أساسي · HSK 1',
        pillClass: 'bg-vermilion-soft text-vermilion-dark border-vermilion/30',
      };
    default:
      return {
        shortLabel: en ? 'Basic' : 'أساسي',
        fullLabel: en ? 'Basic' : 'حرف أساسي',
        pillClass: 'bg-navy/10 text-navy border-navy/20',
      };
  }
}

export interface KanaGroup {
  id: string;
  script: KanaScript;
  order: number;
  titleAr: string;
  subtitleAr: string;
  jpLabel: string;
  chars: string[];
}

export const KANA_GROUPS: KanaGroup[] = [
  // Hiragana (46 basic + 25 dakuten/handakuten = 71)
  { id: 'h-a', script: 'hiragana', order: 1, titleAr: 'حروف العلة الخمسة', subtitleAr: 'أساس النطق الياباني وكل الحروف اللاحقة', jpLabel: 'あ行', chars: ['あ', 'い', 'う', 'え', 'お'] },
  { id: 'h-ka', script: 'hiragana', order: 2, titleAr: 'صف الكاف والغين', subtitleAr: 'حروف الكاف الأساسية + المشتقة بالشرطتين (が〜ご)', jpLabel: 'か・が行', chars: ['か', 'き', 'く', 'け', 'こ', 'が', 'ぎ', 'ぐ', 'げ', 'ご'] },
  { id: 'h-sa', script: 'hiragana', order: 3, titleAr: 'صف السين والزاي', subtitleAr: 'حروف السين الأساسية + المشتقة بالشرطتين (ざ〜ぞ)', jpLabel: 'さ・ざ行', chars: ['さ', 'し', 'す', 'せ', 'そ', 'ざ', 'じ', 'ず', 'ぜ', 'ぞ'] },
  { id: 'h-ta', script: 'hiragana', order: 4, titleAr: 'صف التاء والدال', subtitleAr: 'حروف التاء الأساسية + المشتقة بالشرطتين (だ〜ど)', jpLabel: 'た・だ行', chars: ['た', 'ち', 'つ', 'て', 'と', 'だ', 'ぢ', 'づ', 'で', 'ど'] },
  { id: 'h-na', script: 'hiragana', order: 5, titleAr: 'صف النون', subtitleAr: 'حروف انسيابية ذات منحنيات هادئة', jpLabel: 'な行', chars: ['な', 'に', 'ぬ', 'ね', 'の'] },
  { id: 'h-ha', script: 'hiragana', order: 6, titleAr: 'صف الهاء والباء والـ P', subtitleAr: 'حروف الهاء الأساسية + الشرطتان (ば〜ぼ) والدائرة (ぱ〜ぽ)', jpLabel: 'は・ば・ぱ行', chars: ['は', 'ひ', 'ふ', 'へ', 'ほ', 'ば', 'び', 'ぶ', 'べ', 'ぼ', 'ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'] },
  { id: 'h-ma', script: 'hiragana', order: 7, titleAr: 'صف الميم', subtitleAr: 'حروف متوازنة تجمع الخطوط الأفقية والمنحنية', jpLabel: 'ま行', chars: ['ま', 'み', 'む', 'め', 'も'] },
  { id: 'h-ya', script: 'hiragana', order: 8, titleAr: 'صف الياء', subtitleAr: 'ثلاثة حروف أساسية تدخل في الأصوات المركبة', jpLabel: 'や行', chars: ['や', 'ゆ', 'よ'] },
  { id: 'h-ra', script: 'hiragana', order: 9, titleAr: 'صف الراء', subtitleAr: 'صوت ياباني لطيف بين الراء واللام', jpLabel: 'ら行', chars: ['ら', 'り', 'る', 'れ', 'ろ'] },
  { id: 'h-wa', script: 'hiragana', order: 10, titleAr: 'صف الواو والنون الساكنة', subtitleAr: 'ختام جدول الهيراغانا', jpLabel: 'わ行・ん', chars: ['わ', 'を', 'ん'] },

  // Katakana (46 basic + 25 dakuten/handakuten = 71)
  { id: 'k-a', script: 'katakana', order: 1, titleAr: 'حروف العلة — كاتاكانا', subtitleAr: 'خطوط مستقيمة وزوايا حادة وأنيقة', jpLabel: 'ア行', chars: ['ア', 'イ', 'ウ', 'エ', 'オ'] },
  { id: 'k-ka', script: 'katakana', order: 2, titleAr: 'صف الكاف والغين — كاتاكانا', subtitleAr: 'الكاف الأساسية + المشتقة بالشرطتين (ガ〜ゴ)', jpLabel: 'カ・ガ行', chars: ['カ', 'キ', 'ク', 'ケ', 'コ', 'ガ', 'ギ', 'グ', 'ゲ', 'ゴ'] },
  { id: 'k-sa', script: 'katakana', order: 3, titleAr: 'صف السين والزاي — كاتاكانا', subtitleAr: 'السين الأساسية + المشتقة بالشرطتين (ザ〜ゾ)', jpLabel: 'サ・ザ行', chars: ['サ', 'シ', 'ス', 'セ', 'ソ', 'ザ', 'ジ', 'ズ', 'ゼ', 'ゾ'] },
  { id: 'k-ta', script: 'katakana', order: 4, titleAr: 'صف التاء والدال — كاتاكانا', subtitleAr: 'التاء الأساسية + المشتقة بالشرطتين (ダ〜ド)', jpLabel: 'タ・ダ行', chars: ['タ', 'チ', 'ツ', 'テ', 'ト', 'ダ', 'ヂ', 'ヅ', 'デ', 'ド'] },
  { id: 'k-na', script: 'katakana', order: 5, titleAr: 'صف النون — كاتاكانا', subtitleAr: 'أشكال مختصرة وسريعة الكتابة', jpLabel: 'ナ行', chars: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'] },
  { id: 'k-ha', script: 'katakana', order: 6, titleAr: 'صف الهاء والباء والـ P — كاتاكانا', subtitleAr: 'الهاء الأساسية + الشرطتان (バ〜ボ) والدائرة (パ〜ポ)', jpLabel: 'ハ・バ・パ行', chars: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ', 'バ', 'ビ', 'ブ', 'ベ', 'ボ', 'パ', 'ピ', 'プ', 'ペ', 'ポ'] },
  { id: 'k-ma', script: 'katakana', order: 7, titleAr: 'صف الميم — كاتاكانا', subtitleAr: 'تدرّبي على توازن الزوايا في マ و ム', jpLabel: 'マ行', chars: ['マ', 'ミ', 'ム', 'メ', 'モ'] },
  { id: 'k-ya', script: 'katakana', order: 8, titleAr: 'صف الياء — كاتاكانا', subtitleAr: 'ثلاثة حروف حادة وواضحة', jpLabel: 'ヤ行', chars: ['ヤ', 'ユ', 'ヨ'] },
  { id: 'k-ra', script: 'katakana', order: 9, titleAr: 'صف الراء — كاتاكانا', subtitleAr: 'انتبهي لارتفاع الخط الأول في リ', jpLabel: 'ラ行', chars: ['ラ', 'リ', 'ル', 'レ', 'ロ'] },
  { id: 'k-wa', script: 'katakana', order: 10, titleAr: 'صف الواو والنون — كاتاكانا', subtitleAr: 'ختام جدول الكاتاكانا', jpLabel: 'ワ行・ン', chars: ['ワ', 'ヲ', 'ン'] },
];

type RawBaseKanaChar = Omit<KanaChar, 'variant' | 'baseChar'>;

const RAW_BASE_KANA_LIST: RawBaseKanaChar[] = [
  // ============== HIRAGANA ==============
  {
    char: 'あ', romaji: 'a', arabic: 'آ', script: 'hiragana', groupId: 'h-a',
    tipAr: 'ابدئي بخط أفقي قصير، ثم خط عمودي مائل قليلاً، وأخيراً الحلقة العريضة من اليمين إلى اليسار.',
    example: { jp: 'あい', romaji: 'ai', ar: 'حُب' },
    strokes: [
      [[26, 30], [50, 28], [72, 26]],
      [[48, 16], [46, 46], [48, 76]],
      [[64, 42], [56, 62], [38, 76], [24, 72], [28, 56], [52, 46], [76, 54], [74, 74], [58, 84]],
    ],
  },
  {
    char: 'い', romaji: 'i', arabic: 'إي', script: 'hiragana', groupId: 'h-a',
    tipAr: 'خطان متقابلان؛ الأيسر أطول مع ارتداد خفيف للأعلى، والأيمن أقصر وأكثر استقامة.',
    example: { jp: 'いえ', romaji: 'ie', ar: 'منزل' },
    strokes: [
      [[28, 26], [26, 52], [32, 74], [42, 66]],
      [[66, 30], [72, 48], [72, 66]],
    ],
  },
  {
    char: 'う', romaji: 'u', arabic: 'أو', script: 'hiragana', groupId: 'h-a',
    tipAr: 'شرطة قصيرة مائلة في الأعلى، يتبعها قوس واسع ومنساب يشبه الأذن.',
    example: { jp: 'うみ', romaji: 'umi', ar: 'بحر' },
    strokes: [
      [[40, 20], [56, 26]],
      [[32, 44], [54, 38], [68, 46], [64, 66], [44, 84]],
    ],
  },
  {
    char: 'え', romaji: 'e', arabic: 'إيه', script: 'hiragana', groupId: 'h-a',
    tipAr: 'شرطة علوية قصيرة، ثم خط متعرج يبدأ أفقياً وينزل مائلاً ثم يرتفع كموجة صغيرة.',
    example: { jp: 'えき', romaji: 'eki', ar: 'محطة قطار' },
    strokes: [
      [[40, 20], [58, 26]],
      [[26, 44], [62, 40], [26, 78], [48, 60], [56, 76], [76, 76]],
    ],
  },
  {
    char: 'お', romaji: 'o', arabic: 'أوه', script: 'hiragana', groupId: 'h-a',
    tipAr: 'خط أفقي، ثم عمودي يلتف في حلقة واسعة، ولا تنسي النقطة الصغيرة في الأعلى يميناً.',
    example: { jp: 'おちゃ', romaji: 'ocha', ar: 'شاي' },
    strokes: [
      [[24, 34], [52, 32]],
      [[38, 18], [38, 72], [24, 70], [28, 56], [54, 48], [74, 58], [70, 76], [54, 82]],
      [[66, 24], [78, 34]],
    ],
  },

  // K-row
  {
    char: 'か', romaji: 'ka', arabic: 'كا', script: 'hiragana', groupId: 'h-ka',
    tipAr: 'ابدئي بالقوس المنحني من اليسار للأسفل، ثم الخط المائل الذي يقطعه، وأخيراً الشرطة الجانبية.',
    example: { jp: 'かぜ', romaji: 'kaze', ar: 'رياح' },
    strokes: [
      [[20, 40], [50, 34], [56, 54], [48, 76], [38, 70]],
      [[40, 20], [34, 52], [24, 78]],
      [[68, 30], [78, 46]],
    ],
  },
  {
    char: 'き', romaji: 'ki', arabic: 'كي', script: 'hiragana', groupId: 'h-ka',
    tipAr: 'خطان أفقيان متوازيان يميلان قليلاً للأعلى، يقطعهما خط مائل، وتحته قوس منفصل.',
    example: { jp: 'き', romaji: 'ki', ar: 'شجرة' },
    strokes: [
      [[26, 30], [68, 24]],
      [[24, 46], [70, 40]],
      [[42, 16], [52, 46], [62, 62]],
      [[30, 68], [38, 80], [64, 80]],
    ],
  },
  {
    char: 'く', romaji: 'ku', arabic: 'كو', script: 'hiragana', groupId: 'h-ka',
    tipAr: 'خط واحد بسيط بزاوية واضحة في المنتصف، مرسوم بحركة متواصلة.',
    example: { jp: 'くも', romaji: 'kumo', ar: 'سحابة' },
    strokes: [
      [[62, 18], [34, 48], [64, 82]],
    ],
  },
  {
    char: 'け', romaji: 'ke', arabic: 'كيه', script: 'hiragana', groupId: 'h-ka',
    tipAr: 'خط عمودي يسار مع ارتداد خفيف، ثم أفقي يمين، ثم عمودي يقطعه وينحني لليسار.',
    example: { jp: 'けさ', romaji: 'kesa', ar: 'هذا الصباح' },
    strokes: [
      [[26, 22], [24, 56], [28, 78], [36, 70]],
      [[48, 38], [78, 34]],
      [[64, 18], [64, 58], [52, 82]],
    ],
  },
  {
    char: 'こ', romaji: 'ko', arabic: 'كوه', script: 'hiragana', groupId: 'h-ka',
    tipAr: 'خطان أفقيان متقابلان؛ العلوي قصير مع انحناءة خفيفة، والسفلي يبدأ بلمسة ثم يستقيم.',
    example: { jp: 'こえ', romaji: 'koe', ar: 'صوت' },
    strokes: [
      [[30, 28], [54, 26], [66, 32]],
      [[26, 62], [36, 74], [72, 74]],
    ],
  },

  // S-row
  {
    char: 'さ', romaji: 'sa', arabic: 'سا', script: 'hiragana', groupId: 'h-sa',
    tipAr: 'يشبه حرف き لكن بخط أفقي واحد فقط في الأعلى.',
    example: { jp: 'さくら', romaji: 'sakura', ar: 'زهر الكرز' },
    strokes: [
      [[24, 34], [72, 28]],
      [[42, 16], [56, 48], [64, 60]],
      [[30, 68], [40, 80], [66, 80]],
    ],
  },
  {
    char: 'し', romaji: 'shi', arabic: 'شي', script: 'hiragana', groupId: 'h-sa',
    tipAr: 'خط واحد ينزل مستقيماً ثم ينحني برفق نحو اليمين والأعلى.',
    example: { jp: 'しろ', romaji: 'shiro', ar: 'أبيض' },
    strokes: [
      [[36, 18], [36, 62], [44, 78], [62, 76], [74, 60]],
    ],
  },
  {
    char: 'す', romaji: 'su', arabic: 'سو', script: 'hiragana', groupId: 'h-sa',
    tipAr: 'خط أفقي، ثم عمودي ينزل ليرسم حلقة صغيرة في المنتصف ويستمر للأسفل يساراً.',
    example: { jp: 'すみ', romaji: 'sumi', ar: 'حبر الخط' },
    strokes: [
      [[20, 30], [78, 26]],
      [[56, 16], [56, 54], [44, 62], [38, 52], [48, 44], [58, 56], [54, 74], [40, 86]],
    ],
  },
  {
    char: 'せ', romaji: 'se', arabic: 'سيه', script: 'hiragana', groupId: 'h-sa',
    tipAr: 'ابدئي بالأفقي الطويل، ثم العمودي الأيمن القصير، وأخيراً العمودي الأيسر مع القاعدة.',
    example: { jp: 'せかい', romaji: 'sekai', ar: 'العالم' },
    strokes: [
      [[18, 44], [82, 38]],
      [[64, 20], [64, 54], [54, 56]],
      [[36, 24], [36, 68], [44, 78], [74, 76]],
    ],
  },
  {
    char: 'そ', romaji: 'so', arabic: 'سوه', script: 'hiragana', groupId: 'h-sa',
    tipAr: 'حركة واحدة متصلة: خط علوي، انحدار لليسار، أفقي طويل، ثم قوس ناعم بالأسفل.',
    example: { jp: 'そら', romaji: 'sora', ar: 'سماء' },
    strokes: [
      [[34, 22], [62, 20], [26, 48], [74, 44], [50, 56], [44, 72], [64, 82]],
    ],
  },

  // T-row
  {
    char: 'た', romaji: 'ta', arabic: 'تا', script: 'hiragana', groupId: 'h-ta',
    tipAr: 'أفقي قصير يقطعه خط مائل طويل، وفي الجهة اليمنى خطان أفقيان قصيران مثل حرف こ.',
    example: { jp: 'たけ', romaji: 'take', ar: 'خيزران' },
    strokes: [
      [[20, 32], [52, 28]],
      [[38, 16], [30, 52], [22, 80]],
      [[54, 48], [76, 46]],
      [[52, 70], [62, 78], [80, 76]],
    ],
  },
  {
    char: 'ち', romaji: 'chi', arabic: 'تشي', script: 'hiragana', groupId: 'h-ta',
    tipAr: 'أفقي علوي، ثم خط ينزل قليلاً لليسار وينفتح في قوس واسع يميناً للأسفل.',
    example: { jp: 'ちず', romaji: 'chizu', ar: 'خريطة' },
    strokes: [
      [[24, 30], [72, 26]],
      [[46, 16], [38, 52], [56, 46], [72, 56], [68, 74], [44, 84]],
    ],
  },
  {
    char: 'つ', romaji: 'tsu', arabic: 'تسو', script: 'hiragana', groupId: 'h-ta',
    tipAr: 'قوس واحد مفتوح يشبه الموجة، يرتفع قليلاً ثم يلتف بنعومة نحو الأسفل واليسار.',
    example: { jp: 'つき', romaji: 'tsuki', ar: 'قمر' },
    strokes: [
      [[22, 42], [52, 32], [76, 42], [72, 64], [44, 78]],
    ],
  },
  {
    char: 'て', romaji: 'te', arabic: 'تيه', script: 'hiragana', groupId: 'h-ta',
    tipAr: 'خط واحد يبدأ أفقياً لليمين ثم يرتد لليسار ويرسم قوساً هادئاً نحو الأسفل.',
    example: { jp: 'てがみ', romaji: 'tegami', ar: 'رسالة' },
    strokes: [
      [[22, 30], [74, 26], [52, 44], [44, 62], [52, 76], [72, 80]],
    ],
  },
  {
    char: 'と', romaji: 'to', arabic: 'توه', script: 'hiragana', groupId: 'h-ta',
    tipAr: 'شرطة مائلة قصيرة تلتقي بقوس مفتوح ينزل ثم يستقر أفقياً.',
    example: { jp: 'とり', romaji: 'tori', ar: 'طائر' },
    strokes: [
      [[38, 20], [46, 48]],
      [[70, 38], [44, 52], [34, 68], [48, 78], [74, 76]],
    ],
  },

  // N-row
  {
    char: 'な', romaji: 'na', arabic: 'نا', script: 'hiragana', groupId: 'h-na',
    tipAr: 'ابدئي بالصليب الصغير يساراً، ثم الشرطة العلوية يميناً، وأخيراً الخط السفلي ذو الحلقة.',
    example: { jp: 'なつ', romaji: 'natsu', ar: 'صيف' },
    strokes: [
      [[20, 32], [50, 28]],
      [[36, 16], [28, 48], [20, 68]],
      [[64, 28], [76, 38]],
      [[60, 44], [60, 74], [46, 80], [40, 72], [50, 66], [74, 76]],
    ],
  },
  {
    char: 'に', romaji: 'ni', arabic: 'ني', script: 'hiragana', groupId: 'h-na',
    tipAr: 'عمودي يساري هادئ، بجانبه خطان أفقيان في اليمين تماماً مثل حرف こ.',
    example: { jp: 'にほん', romaji: 'nihon', ar: 'اليابان' },
    strokes: [
      [[26, 22], [24, 56], [28, 78], [34, 70]],
      [[48, 34], [76, 32]],
      [[46, 64], [58, 74], [78, 72]],
    ],
  },
  {
    char: 'ぬ', romaji: 'nu', arabic: 'نو', script: 'hiragana', groupId: 'h-na',
    tipAr: 'خط مائل للأسفل، ثم حركة دائرية واسعة تنتهي بعقدة صغيرة أنيقة في الأسفل يميناً.',
    example: { jp: 'ぬの', romaji: 'nuno', ar: 'قماش' },
    strokes: [
      [[28, 28], [32, 54], [46, 74]],
      [[56, 22], [44, 54], [24, 72], [20, 60], [42, 42], [70, 46], [76, 64], [66, 76], [56, 72], [62, 64], [78, 76]],
    ],
  },
  {
    char: 'ね', romaji: 'ne', arabic: 'نيه', script: 'hiragana', groupId: 'h-na',
    tipAr: 'عمودي في اليسار، ثم حركة متعرجة ترتفع وتلتف لتنتهي بحلقة صغيرة في اليمين.',
    example: { jp: 'ねこ', romaji: 'neko', ar: 'قطة' },
    strokes: [
      [[32, 18], [32, 82]],
      [[20, 36], [42, 32], [20, 64], [50, 38], [68, 38], [72, 64], [62, 78], [52, 74], [58, 66], [78, 76]],
    ],
  },
  {
    char: 'の', romaji: 'no', arabic: 'نوه', script: 'hiragana', groupId: 'h-na',
    tipAr: 'خط واحد انسيابي: انزلي من المنتصف مائلة لليسار ثم التفي في دائرة مفتوحة للأسفل.',
    example: { jp: 'のみもの', romaji: 'nomimono', ar: 'مشروب' },
    strokes: [
      [[52, 26], [46, 56], [30, 74], [20, 62], [32, 34], [60, 28], [78, 46], [74, 72], [54, 82]],
    ],
  },

  // H-row
  {
    char: 'は', romaji: 'ha', arabic: 'ها', script: 'hiragana', groupId: 'h-ha',
    tipAr: 'عمودي يساري، ثم أفقي يميني، ثم عمودي ينزل ليرسم حلقة صغيرة في الأسفل.',
    example: { jp: 'はな', romaji: 'hana', ar: 'زهرة' },
    strokes: [
      [[24, 22], [22, 56], [26, 78], [32, 70]],
      [[46, 36], [78, 34]],
      [[64, 20], [64, 72], [50, 78], [44, 70], [54, 64], [78, 74]],
    ],
  },
  {
    char: 'ひ', romaji: 'hi', arabic: 'هي', script: 'hiragana', groupId: 'h-ha',
    tipAr: 'حركة واحدة متصلة تشبه حدوة حصان مائلة تنتهي بلمسة قصيرة لليمين.',
    example: { jp: 'ひかり', romaji: 'hikari', ar: 'ضوء' },
    strokes: [
      [[22, 32], [38, 28], [26, 58], [38, 78], [58, 74], [68, 46], [76, 32], [82, 46]],
    ],
  },
  {
    char: 'ふ', romaji: 'fu', arabic: 'فو', script: 'hiragana', groupId: 'h-ha',
    tipAr: 'شرطة علوية، ثم جسم منحنٍ في المنتصف، تحيط به نقطتان متقابلتان يساراً ويميناً.',
    example: { jp: 'ふゆ', romaji: 'fuyu', ar: 'شتاء' },
    strokes: [
      [[44, 18], [58, 26]],
      [[44, 42], [56, 54], [56, 72], [44, 76]],
      [[24, 54], [20, 68]],
      [[72, 50], [80, 64]],
    ],
  },
  {
    char: 'へ', romaji: 'he', arabic: 'هيه', script: 'hiragana', groupId: 'h-ha',
    tipAr: 'جبل بسيط بخط واحد؛ الصعود قصير والهبوط أطول وأكثر هدوءاً.',
    example: { jp: 'へや', romaji: 'heya', ar: 'غرفة' },
    strokes: [
      [[18, 58], [38, 38], [82, 68]],
    ],
  },
  {
    char: 'ほ', romaji: 'ho', arabic: 'هوه', script: 'hiragana', groupId: 'h-ha',
    tipAr: 'مثل حرف は تماماً ولكن بخطين أفقيين في الأعلى يميناً بدون خروج العمودي فوق الخط الأول.',
    example: { jp: 'ほし', romaji: 'hoshi', ar: 'نجمة' },
    strokes: [
      [[22, 22], [20, 56], [24, 78], [30, 70]],
      [[44, 28], [76, 26]],
      [[44, 46], [76, 44]],
      [[62, 28], [62, 74], [48, 80], [42, 72], [52, 66], [78, 76]],
    ],
  },

  // M-row
  {
    char: 'ま', romaji: 'ma', arabic: 'ما', script: 'hiragana', groupId: 'h-ma',
    tipAr: 'خطان أفقيان متوازيان يقطعهما عمودي في المنتصف ينتهي بحلقة متوازنة.',
    example: { jp: 'まち', romaji: 'machi', ar: 'مدينة' },
    strokes: [
      [[24, 30], [74, 26]],
      [[28, 48], [70, 44]],
      [[50, 16], [50, 72], [36, 78], [30, 70], [42, 64], [74, 74]],
    ],
  },
  {
    char: 'み', romaji: 'mi', arabic: 'مي', script: 'hiragana', groupId: 'h-ma',
    tipAr: 'حركة أولى ترسم خطاً وحلقة تشبه الرقم 2، ثم خط مائل يقطع ذيلها يميناً.',
    example: { jp: 'みず', romaji: 'mizu', ar: 'ماء' },
    strokes: [
      [[30, 26], [54, 22], [44, 54], [32, 72], [22, 66], [30, 54], [58, 56], [80, 68]],
      [[72, 42], [68, 66], [58, 82]],
    ],
  },
  {
    char: 'む', romaji: 'mu', arabic: 'مو', script: 'hiragana', groupId: 'h-ma',
    tipAr: 'أفقي قصير، ثم عمودي بحلقة صغيرة يتمدد يميناً ويرتفع قليلاً، مع شرطة في اليمين.',
    example: { jp: 'むら', romaji: 'mura', ar: 'قرية' },
    strokes: [
      [[22, 32], [52, 28]],
      [[38, 18], [38, 58], [28, 66], [24, 58], [34, 52], [38, 76], [62, 78], [74, 68], [72, 56]],
      [[68, 28], [78, 38]],
    ],
  },
  {
    char: 'め', romaji: 'me', arabic: 'ميه', script: 'hiragana', groupId: 'h-ma',
    tipAr: 'يشبه حرف ぬ تماماً ولكن بدون العقدة الصغيرة في النهاية.',
    example: { jp: 'め', romaji: 'me', ar: 'عين' },
    strokes: [
      [[28, 28], [34, 56], [46, 74]],
      [[58, 22], [44, 56], [24, 72], [20, 58], [44, 40], [72, 44], [78, 64], [60, 82]],
    ],
  },
  {
    char: 'も', romaji: 'mo', arabic: 'موه', script: 'hiragana', groupId: 'h-ma',
    tipAr: 'ابدئي بالقوس العمودي أولاً، ثم أضيفي الخطين الأفقيين عليه.',
    example: { jp: 'もり', romaji: 'mori', ar: 'غابة' },
    strokes: [
      [[48, 18], [42, 54], [44, 76], [62, 78], [72, 64]],
      [[26, 36], [66, 34]],
      [[28, 54], [64, 52]],
    ],
  },

  // Y-row
  {
    char: 'や', romaji: 'ya', arabic: 'يا', script: 'hiragana', groupId: 'h-ya',
    tipAr: 'قوس عريض من اليسار لليمين، ثم شرطة علوية قصيرة، وأخيراً الخط المائل الطويل.',
    example: { jp: 'やま', romaji: 'yama', ar: 'جبل' },
    strokes: [
      [[20, 48], [52, 34], [76, 40], [74, 58], [58, 64]],
      [[52, 18], [60, 28]],
      [[34, 24], [44, 56], [52, 82]],
    ],
  },
  {
    char: 'ゆ', romaji: 'yu', arabic: 'يو', script: 'hiragana', groupId: 'h-ya',
    tipAr: 'خط عمودي يلتف في حلقة واسعة كالسمكة، ثم يقطعه خط عمودي طويل في المنتصف.',
    example: { jp: 'ゆき', romaji: 'yuki', ar: 'ثلج' },
    strokes: [
      [[26, 26], [24, 68], [38, 46], [62, 36], [78, 48], [72, 68], [50, 74]],
      [[56, 20], [56, 58], [46, 84]],
    ],
  },
  {
    char: 'よ', romaji: 'yo', arabic: 'يوه', script: 'hiragana', groupId: 'h-ya',
    tipAr: 'شرطة أفقية قصيرة يميناً أولاً، ثم عمودي ينزل ويرسم حلقة متزنة في الأسفل.',
    example: { jp: 'よる', romaji: 'yoru', ar: 'ليل' },
    strokes: [
      [[50, 34], [74, 32]],
      [[50, 18], [50, 72], [36, 78], [28, 70], [40, 62], [74, 76]],
    ],
  },

  // R-row
  {
    char: 'ら', romaji: 'ra', arabic: 'را', script: 'hiragana', groupId: 'h-ra',
    tipAr: 'شرطة علوية قصيرة، ثم خط ينزل وينفتح في قوس واسع نحو اليمين والأسفل.',
    example: { jp: 'らく', romaji: 'raku', ar: 'راحة' },
    strokes: [
      [[38, 18], [56, 26]],
      [[34, 34], [32, 56], [54, 48], [70, 58], [64, 76], [40, 84]],
    ],
  },
  {
    char: 'り', romaji: 'ri', arabic: 'ري', script: 'hiragana', groupId: 'h-ra',
    tipAr: 'خطان عموديان؛ الأيسر أقصر برفعة خفيفة، والأيمن أطول وينحني بنعومة لليسار.',
    example: { jp: 'りんご', romaji: 'ringo', ar: 'تفاحة' },
    strokes: [
      [[34, 24], [32, 52], [38, 46]],
      [[64, 20], [66, 54], [52, 82]],
    ],
  },
  {
    char: 'る', romaji: 'ru', arabic: 'رو', script: 'hiragana', groupId: 'h-ra',
    tipAr: 'يشبه الرقم 3 بحركة واحدة متواصلة تنتهي بحلقة صغيرة مغلقة في الأسفل.',
    example: { jp: 'るす', romaji: 'rusu', ar: 'غياب' },
    strokes: [
      [[32, 22], [62, 20], [28, 52], [58, 46], [74, 60], [66, 78], [46, 80], [40, 72], [52, 68], [58, 76]],
    ],
  },
  {
    char: 'れ', romaji: 're', arabic: 'ريه', script: 'hiragana', groupId: 'h-ra',
    tipAr: 'عمودي يساري، ثم حركة متعرجة تنزل وتنساب للأعلى يميناً بدون عقدة.',
    example: { jp: 'れきし', romaji: 'rekishi', ar: 'تاريخ' },
    strokes: [
      [[32, 18], [32, 82]],
      [[20, 36], [42, 32], [20, 66], [54, 36], [68, 38], [64, 74], [78, 72]],
    ],
  },
  {
    char: 'ろ', romaji: 'ro', arabic: 'روه', script: 'hiragana', groupId: 'h-ra',
    tipAr: 'مثل حرف る تماماً لكن بنهاية مفتوحة بدون حلقة.',
    example: { jp: 'ろうそく', romaji: 'rousoku', ar: 'شمعة' },
    strokes: [
      [[32, 22], [64, 20], [28, 52], [60, 48], [74, 62], [62, 78], [38, 82]],
    ],
  },

  // W-row & N
  {
    char: 'わ', romaji: 'wa', arabic: 'وا', script: 'hiragana', groupId: 'h-wa',
    tipAr: 'عمودي يساري، ثم حركة متعرجة تتسع في قوس مستدير يشبه الجناح نحو اليمين.',
    example: { jp: 'わし', romaji: 'washi', ar: 'ورق الواشي' },
    strokes: [
      [[32, 18], [32, 82]],
      [[20, 36], [42, 32], [20, 64], [54, 38], [74, 46], [72, 68], [54, 80]],
    ],
  },
  {
    char: 'を', romaji: 'wo', arabic: 'ووه', script: 'hiragana', groupId: 'h-wa',
    tipAr: 'حرف خاص يُستخدم كأداة نحوية؛ أفقية أولى، ثم التواءة متوازنة، وأخيراً قوس سفلي.',
    example: { jp: 'みずをのむ', romaji: 'mizu wo nomu', ar: 'يشرب الماء' },
    strokes: [
      [[24, 28], [68, 26]],
      [[44, 16], [34, 48], [52, 46], [56, 62]],
      [[74, 48], [40, 58], [34, 72], [52, 80], [74, 78]],
    ],
  },
  {
    char: 'ん', romaji: 'n', arabic: 'نْ', script: 'hiragana', groupId: 'h-wa',
    tipAr: 'الصوت الساكن الوحيد؛ خط واحد ينحدر لليسار ثم يرتفع كحرف h انسيابي وينتهي للأعلى.',
    example: { jp: 'ほん', romaji: 'hon', ar: 'كتاب' },
    strokes: [
      [[54, 20], [38, 54], [24, 78], [46, 54], [58, 58], [58, 76], [72, 78], [82, 64]],
    ],
  },

  // ============== KATAKANA ==============
  {
    char: 'ア', romaji: 'a', arabic: 'آ', script: 'katakana', groupId: 'k-a',
    tipAr: 'خط أفقي بزاوية حادة يعود مائلاً قليلاً، ثم خط منحنٍ ينزل من المنتصف.',
    example: { jp: 'アイス', romaji: 'aisu', ar: 'آيس كريم' },
    strokes: [
      [[22, 26], [76, 26], [56, 48]],
      [[48, 42], [46, 64], [32, 82]],
    ],
  },
  {
    char: 'イ', romaji: 'i', arabic: 'إي', script: 'katakana', groupId: 'k-a',
    tipAr: 'خط مائل طويل من أعلى اليمين إلى اليسار، ثم عمودي مستقيم ينزل من منتصفه.',
    example: { jp: 'インク', romaji: 'inku', ar: 'حبر' },
    strokes: [
      [[66, 20], [44, 44], [22, 60]],
      [[52, 40], [52, 82]],
    ],
  },
  {
    char: 'ウ', romaji: 'u', arabic: 'أو', script: 'katakana', groupId: 'k-a',
    tipAr: 'شرطة علوية قصيرة، خط يساري قصير، ثم أفقي ينحدر بانسيابية نحو الأسفل يساراً.',
    example: { jp: 'ウール', romaji: 'uuru', ar: 'صوف' },
    strokes: [
      [[50, 16], [50, 32]],
      [[26, 34], [26, 52]],
      [[26, 34], [74, 34], [64, 62], [40, 82]],
    ],
  },
  {
    char: 'エ', romaji: 'e', arabic: 'إيه', script: 'katakana', groupId: 'k-a',
    tipAr: 'ثلاثة خطوط هندسية متقنة: أفقي علوي، عمودي في المنتصف، وأفقي سفلي أعرض.',
    example: { jp: 'エネルギー', romaji: 'enerugii', ar: 'طاقة' },
    strokes: [
      [[28, 28], [72, 28]],
      [[50, 28], [50, 74]],
      [[18, 74], [82, 74]],
    ],
  },
  {
    char: 'オ', romaji: 'o', arabic: 'أوه', script: 'katakana', groupId: 'k-a',
    tipAr: 'أفقي علوي، ثم عمودي طويل بخطاف صغير، ثم خط مائل يخرج من نقطة التقاطع لليسار.',
    example: { jp: 'オレンジ', romaji: 'orenji', ar: 'برتقال' },
    strokes: [
      [[22, 34], [78, 34]],
      [[58, 18], [58, 82], [46, 74]],
      [[58, 34], [40, 56], [22, 72]],
    ],
  },

  // Katakana K
  {
    char: 'カ', romaji: 'ka', arabic: 'كا', script: 'katakana', groupId: 'k-ka',
    tipAr: 'مثل か بالهيراغانا لكن بزوايا حادة وبدون الشرطة الجانبية.',
    example: { jp: 'カメラ', romaji: 'kamera', ar: 'كاميرا' },
    strokes: [
      [[24, 36], [74, 36], [68, 76], [56, 72]],
      [[48, 18], [42, 54], [24, 80]],
    ],
  },
  {
    char: 'キ', romaji: 'ki', arabic: 'كي', script: 'katakana', groupId: 'k-ka',
    tipAr: 'خطان أفقيان متوازيان يقطعهما خط مائل مستمر للأسفل.',
    example: { jp: 'キー', romaji: 'kii', ar: 'مفتاح' },
    strokes: [
      [[24, 34], [74, 28]],
      [[20, 56], [78, 50]],
      [[46, 18], [54, 82]],
    ],
  },
  {
    char: 'ク', romaji: 'ku', arabic: 'كو', script: 'katakana', groupId: 'k-ka',
    tipAr: 'خط مائل يساري قصير، ثم أفقي ينحدر بقوس طويل أنيق نحو اليسار.',
    example: { jp: 'クラス', romaji: 'kurasu', ar: 'صف دراسي' },
    strokes: [
      [[46, 18], [28, 48]],
      [[40, 30], [72, 30], [56, 62], [32, 82]],
    ],
  },
  {
    char: 'ケ', romaji: 'ke', arabic: 'كيه', script: 'katakana', groupId: 'k-ka',
    tipAr: 'مائل يساري، ثم أفقي يخرج من منتصفه، ثم خط ينزل من منتصف الأفقي للأسفل يساراً.',
    example: { jp: 'ケーキ', romaji: 'keeki', ar: 'كعكة' },
    strokes: [
      [[40, 18], [24, 52]],
      [[34, 36], [78, 36]],
      [[56, 36], [52, 64], [36, 82]],
    ],
  },
  {
    char: 'コ', romaji: 'ko', arabic: 'كوه', script: 'katakana', groupId: 'k-ka',
    tipAr: 'زاوية قائمة علوية ويمينية بحركة واحدة، ثم قاعدة أفقية تغلق الشكل من الأسفل.',
    example: { jp: 'コーヒー', romaji: 'koohii', ar: 'قهوة' },
    strokes: [
      [[26, 28], [74, 28], [74, 74]],
      [[26, 74], [74, 74]],
    ],
  },

  // Katakana S
  {
    char: 'サ', romaji: 'sa', arabic: 'سا', script: 'katakana', groupId: 'k-sa',
    tipAr: 'أفقي علوي، ثم عمودي يساري قصير، ثم عمودي يميني أطول ينحني لليسار.',
    example: { jp: 'サラダ', romaji: 'sarada', ar: 'سلطة' },
    strokes: [
      [[20, 38], [80, 38]],
      [[36, 22], [36, 58]],
      [[64, 18], [64, 56], [48, 82]],
    ],
  },
  {
    char: 'シ', romaji: 'shi', arabic: 'شي', script: 'katakana', groupId: 'k-sa',
    tipAr: 'شرطتان جانبيتان أفقيتان، ثم خط ثالث يصعد من الأسفل للأعلى يميناً!',
    example: { jp: 'シャツ', romaji: 'shatsu', ar: 'قميص' },
    strokes: [
      [[28, 24], [42, 32]],
      [[22, 46], [36, 54]],
      [[30, 78], [56, 62], [78, 34]],
    ],
  },
  {
    char: 'ス', romaji: 'su', arabic: 'سو', script: 'katakana', groupId: 'k-sa',
    tipAr: 'أفقي ينحدر مائلاً لليسار، ثم خط قصير ينزل من المنتصف نحو اليمين.',
    example: { jp: 'スポーツ', romaji: 'supootsu', ar: 'رياضة' },
    strokes: [
      [[26, 28], [72, 28], [50, 58], [24, 80]],
      [[54, 54], [78, 78]],
    ],
  },
  {
    char: 'セ', romaji: 'se', arabic: 'سيه', script: 'katakana', groupId: 'k-sa',
    tipAr: 'أفقي مائل قليلاً للأعلى ينتهي بخطاف للداخل، ثم عمودي يساري بقاعدة أفقية.',
    example: { jp: 'セーター', romaji: 'seetaa', ar: 'سترة صوفية' },
    strokes: [
      [[20, 44], [78, 34], [62, 56]],
      [[40, 20], [40, 72], [48, 78], [76, 78]],
    ],
  },
  {
    char: 'ソ', romaji: 'so', arabic: 'سوه', script: 'katakana', groupId: 'k-sa',
    tipAr: 'شرطة علوية قصيرة، ثم خط ينزل من الأعلى يميناً إلى الأسفل يساراً.',
    example: { jp: 'ソファ', romaji: 'sofa', ar: 'أريكة' },
    strokes: [
      [[28, 24], [38, 42]],
      [[72, 22], [58, 56], [34, 80]],
    ],
  },

  // Katakana T
  {
    char: 'タ', romaji: 'ta', arabic: 'تا', script: 'katakana', groupId: 'k-ta',
    tipAr: 'يشبه ク تماماً مع إضافة شرطة مائلة قصيرة في المنتصف.',
    example: { jp: 'タクシー', romaji: 'takushii', ar: 'سيارة أجرة' },
    strokes: [
      [[46, 18], [26, 50]],
      [[40, 30], [72, 30], [56, 62], [30, 82]],
      [[38, 44], [58, 56]],
    ],
  },
  {
    char: 'チ', romaji: 'chi', arabic: 'تشي', script: 'katakana', groupId: 'k-ta',
    tipAr: 'شرطة علوية من اليمين لليسار، ثم أفقي عريض، ثم عمودي يقطعهما وينحني لليسار.',
    example: { jp: 'チーズ', romaji: 'chiizu', ar: 'جبن' },
    strokes: [
      [[66, 20], [32, 28]],
      [[20, 48], [80, 48]],
      [[52, 24], [52, 60], [36, 82]],
    ],
  },
  {
    char: 'ツ', romaji: 'tsu', arabic: 'تسو', script: 'katakana', groupId: 'k-ta',
    tipAr: 'شرطتان عموديتان قصيرتان في الأعلى، ثم خط ثالث ينزل من أعلى اليمين إلى الأسفل يساراً.',
    example: { jp: 'ツアー', romaji: 'tsuaa', ar: 'جولة سياحية' },
    strokes: [
      [[24, 24], [32, 42]],
      [[46, 20], [52, 38]],
      [[76, 24], [62, 58], [34, 80]],
    ],
  },
  {
    char: 'テ', romaji: 'te', arabic: 'تيه', script: 'katakana', groupId: 'k-ta',
    tipAr: 'أفقي قصير، ثم أفقي أطول، ثم خط ينزل من المنتصف وينحني قليلاً لليسار.',
    example: { jp: 'テーブル', romaji: 'teeburu', ar: 'طاولة' },
    strokes: [
      [[28, 24], [72, 24]],
      [[18, 44], [82, 44]],
      [[52, 44], [50, 68], [36, 82]],
    ],
  },
  {
    char: 'ト', romaji: 'to', arabic: 'توه', script: 'katakana', groupId: 'k-ta',
    tipAr: 'عمودي مستقيم طويل، تخرج من منتصفه شرطة مائلة نحو الأسفل يميناً.',
    example: { jp: 'トマト', romaji: 'tomato', ar: 'طماطم' },
    strokes: [
      [[42, 18], [42, 82]],
      [[42, 44], [72, 58]],
    ],
  },

  // Katakana N
  {
    char: 'ナ', romaji: 'na', arabic: 'نا', script: 'katakana', groupId: 'k-na',
    tipAr: 'أفقي عريض، يقطعه عمودي ينحني برفق نحو اليسار في الأسفل.',
    example: { jp: 'ナイフ', romaji: 'naifu', ar: 'سكين' },
    strokes: [
      [[20, 38], [80, 38]],
      [[52, 18], [50, 58], [34, 82]],
    ],
  },
  {
    char: 'ニ', romaji: 'ni', arabic: 'ني', script: 'katakana', groupId: 'k-na',
    tipAr: 'خطان أفقيان متوازيان؛ العلوي أقصر والسفلي أعرض.',
    example: { jp: 'ニュース', romaji: 'nyuusu', ar: 'أخبار' },
    strokes: [
      [[30, 32], [70, 32]],
      [[20, 68], [80, 68]],
    ],
  },
  {
    char: 'ヌ', romaji: 'nu', arabic: 'نو', script: 'katakana', groupId: 'k-na',
    tipAr: 'يشبه ス لكن الشرطة الثانية تقطع الخط المائل بشكل أوضح كعلامة تقاطع.',
    example: { jp: 'ヌードル', romaji: 'nuudoru', ar: 'نودلز' },
    strokes: [
      [[26, 26], [72, 26], [52, 58], [26, 82]],
      [[38, 44], [74, 74]],
    ],
  },
  {
    char: 'ネ', romaji: 'ne', arabic: 'نيه', script: 'katakana', groupId: 'k-na',
    tipAr: 'شرطة علوية، ثم زاوية مائلة لليسار، ثم عمودي في الوسط وشرطة يمينية.',
    example: { jp: 'ネクタイ', romaji: 'nekutai', ar: 'ربطة عنق' },
    strokes: [
      [[48, 16], [56, 26]],
      [[24, 34], [72, 34], [48, 54], [22, 68]],
      [[50, 50], [50, 84]],
      [[56, 54], [78, 68]],
    ],
  },
  {
    char: 'ノ', romaji: 'no', arabic: 'نوه', script: 'katakana', groupId: 'k-na',
    tipAr: 'خط واحد مائل ومنحنٍ برشاقة من الأعلى يميناً إلى الأسفل يساراً.',
    example: { jp: 'ノート', romaji: 'nooto', ar: 'دفتر ملاحظات' },
    strokes: [
      [[68, 22], [54, 54], [28, 80]],
    ],
  },

  // Katakana H
  {
    char: 'ハ', romaji: 'ha', arabic: 'ها', script: 'katakana', groupId: 'k-ha',
    tipAr: 'خطان متباعدان للخارج مثل السقف المفتوح؛ الأيسر منحنٍ قليلاً والأيمن مستقيم.',
    example: { jp: 'ハープ', romaji: 'haapu', ar: 'قيثارة' },
    strokes: [
      [[38, 26], [24, 76]],
      [[60, 26], [78, 76]],
    ],
  },
  {
    char: 'ヒ', romaji: 'hi', arabic: 'هي', script: 'katakana', groupId: 'k-ha',
    tipAr: 'أفقي قصير يخرج من اليسار لليمين مائلاً للأعلى، ثم عمودي بقاعدة عريضة.',
    example: { jp: 'ヒント', romaji: 'hinto', ar: 'تلميح' },
    strokes: [
      [[34, 46], [74, 34]],
      [[32, 20], [32, 72], [40, 78], [76, 78]],
    ],
  },
  {
    char: 'フ', romaji: 'fu', arabic: 'فو', script: 'katakana', groupId: 'k-ha',
    tipAr: 'حركة واحدة: أفقي لليمين ثم منحدر مقوّس نحو الأسفل يساراً.',
    example: { jp: 'フランス', romaji: 'furansu', ar: 'فرنسا' },
    strokes: [
      [[24, 28], [76, 28], [58, 60], [32, 82]],
    ],
  },
  {
    char: 'ヘ', romaji: 'he', arabic: 'هيه', script: 'katakana', groupId: 'k-ha',
    tipAr: 'مطابق تقريباً للهيراغانا へ لكن بقمة أكثر وضوحاً وحدة.',
    example: { jp: 'ヘルメット', romaji: 'herumetto', ar: 'خوذة' },
    strokes: [
      [[18, 56], [38, 36], [82, 68]],
    ],
  },
  {
    char: 'ホ', romaji: 'ho', arabic: 'هوه', script: 'katakana', groupId: 'k-ha',
    tipAr: 'أفقي، ثم عمودي بخطاف صغير، تحيط به شرطتان جانبيتان متناظرتان.',
    example: { jp: 'ホテル', romaji: 'hoteru', ar: 'فندق' },
    strokes: [
      [[22, 34], [78, 34]],
      [[50, 18], [50, 82], [40, 74]],
      [[32, 50], [20, 70]],
      [[68, 50], [80, 70]],
    ],
  },

  // Katakana M
  {
    char: 'マ', romaji: 'ma', arabic: 'ما', script: 'katakana', groupId: 'k-ma',
    tipAr: 'أفقي يعود بزاوية حادة لمنتصف الحرف، تلتقي به شرطة قصيرة للأسفل يميناً.',
    example: { jp: 'マスク', romaji: 'masuku', ar: 'قناع' },
    strokes: [
      [[22, 30], [78, 30], [50, 62]],
      [[40, 54], [62, 76]],
    ],
  },
  {
    char: 'ミ', romaji: 'mi', arabic: 'مي', script: 'katakana', groupId: 'k-ma',
    tipAr: 'ثلاث شرطات مائلة متوازية تنحدر برفق نحو اليمين.',
    example: { jp: 'ミルク', romaji: 'miruku', ar: 'حليب' },
    strokes: [
      [[32, 24], [68, 32]],
      [[30, 48], [66, 56]],
      [[26, 70], [72, 80]],
    ],
  },
  {
    char: 'ム', romaji: 'mu', arabic: 'مو', script: 'katakana', groupId: 'k-ma',
    tipAr: 'خط ينحدر يساراً ثم يتجه أفقياً لليمين، وتختمه شرطة قصيرة مائلة.',
    example: { jp: 'ムード', romaji: 'muudo', ar: 'مزاج' },
    strokes: [
      [[50, 20], [24, 74], [74, 68]],
      [[64, 52], [80, 78]],
    ],
  },
  {
    char: 'メ', romaji: 'me', arabic: 'ميه', script: 'katakana', groupId: 'k-ma',
    tipAr: 'خط مائل طويل من أعلى اليمين إلى الأسفل يساراً، تقطعه شرطة قصيرة في المنتصف.',
    example: { jp: 'メモ', romaji: 'memo', ar: 'ملاحظة' },
    strokes: [
      [[68, 20], [50, 54], [28, 82]],
      [[34, 42], [68, 66]],
    ],
  },
  {
    char: 'モ', romaji: 'mo', arabic: 'موه', script: 'katakana', groupId: 'k-ma',
    tipAr: 'خطان أفقيان أولاً (عكس الهيراغانا)، ثم خط عمودي بقاعدة عريضة.',
    example: { jp: 'モデル', romaji: 'moderu', ar: 'نموذج' },
    strokes: [
      [[26, 28], [74, 28]],
      [[20, 50], [80, 50]],
      [[46, 28], [46, 74], [54, 78], [76, 78]],
    ],
  },

  // Katakana Y
  {
    char: 'ヤ', romaji: 'ya', arabic: 'يا', script: 'katakana', groupId: 'k-ya',
    tipAr: 'خط أفقي مائل للأعلى ينكسر للداخل، يقطعه خط مائل طويل ينزل لليمين.',
    example: { jp: 'ヤシ', romaji: 'yashi', ar: 'نخلة' },
    strokes: [
      [[20, 46], [78, 34], [60, 58]],
      [[38, 20], [56, 82]],
    ],
  },
  {
    char: 'ユ', romaji: 'yu', arabic: 'يو', script: 'katakana', groupId: 'k-ya',
    tipAr: 'مثل コ لكن القاعدة السفلية تمتد أطول من الطرفين.',
    example: { jp: 'ユニーク', romaji: 'yuniiku', ar: 'فريد' },
    strokes: [
      [[28, 32], [68, 32], [64, 74]],
      [[18, 74], [82, 74]],
    ],
  },
  {
    char: 'ヨ', romaji: 'yo', arabic: 'يوه', script: 'katakana', groupId: 'k-ya',
    tipAr: 'زاوية قائمة علوية ويمينية، ثم خط أفقي وسطي، ثم قاعدة سفلية.',
    example: { jp: 'ヨガ', romaji: 'yoga', ar: 'يوغا' },
    strokes: [
      [[28, 24], [72, 24], [72, 78]],
      [[28, 50], [72, 50]],
      [[28, 78], [72, 78]],
    ],
  },

  // Katakana R
  {
    char: 'ラ', romaji: 'ra', arabic: 'را', script: 'katakana', groupId: 'k-ra',
    tipAr: 'خط أفقي علوي قصير، ثم أفقي أطول ينحدر بقوس أنيق لليسار.',
    example: { jp: 'ラジオ', romaji: 'rajio', ar: 'راديو' },
    strokes: [
      [[30, 24], [70, 24]],
      [[22, 42], [76, 42], [60, 68], [34, 84]],
    ],
  },
  {
    char: 'リ', romaji: 'ri', arabic: 'ري', script: 'katakana', groupId: 'k-ra',
    tipAr: 'خطان عموديان حادّان؛ الأيسر أقصر ومستقيم، والأيمن أطول وينحني لليسار.',
    example: { jp: 'リズム', romaji: 'rizumu', ar: 'إيقاع' },
    strokes: [
      [[34, 24], [34, 56]],
      [[66, 20], [66, 56], [46, 82]],
    ],
  },
  {
    char: 'ル', romaji: 'ru', arabic: 'رو', script: 'katakana', groupId: 'k-ra',
    tipAr: 'خط يساري ينحني لليسار، وبجانبه خط يميني ينزل بزاوية حادة ويرتفع لليمين.',
    example: { jp: 'ルール', romaji: 'ruuru', ar: 'قاعدة' },
    strokes: [
      [[34, 26], [32, 58], [20, 78]],
      [[56, 22], [56, 76], [82, 56]],
    ],
  },
  {
    char: 'レ', romaji: 're', arabic: 'ريه', script: 'katakana', groupId: 'k-ra',
    tipAr: 'الجزء الأيمن فقط من حرف ル — ينزل مستقيماً ثم يصعد بثقة نحو اليمين.',
    example: { jp: 'レモン', romaji: 'remon', ar: 'ليمون' },
    strokes: [
      [[34, 22], [34, 78], [78, 52]],
    ],
  },
  {
    char: 'ロ', romaji: 'ro', arabic: 'روه', script: 'katakana', groupId: 'k-ra',
    tipAr: 'مربع بثلاث حركات: الضلع الأيسر، ثم العلوي والأيمن معاً، ثم الضلع السفلي.',
    example: { jp: 'ロボット', romaji: 'robotto', ar: 'روبوت' },
    strokes: [
      [[26, 28], [26, 76]],
      [[26, 28], [74, 28], [74, 76]],
      [[26, 76], [74, 76]],
    ],
  },

  // Katakana W & N
  {
    char: 'ワ', romaji: 'wa', arabic: 'وا', script: 'katakana', groupId: 'k-wa',
    tipAr: 'مثل ウ ولكن بدون الشرطة العلوية الصغيرة.',
    example: { jp: 'ワイン', romaji: 'wain', ar: 'عصير/نبيذ' },
    strokes: [
      [[26, 26], [26, 50]],
      [[26, 26], [74, 26], [62, 60], [38, 82]],
    ],
  },
  {
    char: 'ヲ', romaji: 'wo', arabic: 'ووه', script: 'katakana', groupId: 'k-wa',
    tipAr: 'أفقي علوي ينحدر في قوس، يتوسطه أفقي قصير يوازي الأعلى.',
    example: { jp: 'ヲ', romaji: 'wo', ar: 'أداة نحوية نادرة بالكاتاكانا' },
    strokes: [
      [[24, 26], [74, 26], [62, 62], [36, 82]],
      [[28, 48], [66, 48]],
    ],
  },
  {
    char: 'ン', romaji: 'n', arabic: 'نْ', script: 'katakana', groupId: 'k-wa',
    tipAr: 'شرطة جانبية واحدة، ثم خط يصعد من الأسفل يساراً للأعلى يميناً (عكس ソ!).',
    example: { jp: 'ペン', romaji: 'pen', ar: 'قلم' },
    strokes: [
      [[28, 28], [44, 38]],
      [[28, 76], [56, 60], [78, 34]],
    ],
  },
];

interface DerivedKanaSpec {
  char: string;
  baseChar: string;
  romaji: string;
  arabic: string;
  variant: 'dakuten' | 'handakuten';
  example: { jp: string; romaji: string; ar: string };
}

const DERIVED_KANA_SPECS: DerivedKanaSpec[] = [
  // Hiragana Dakuten (20)
  { char: 'が', baseChar: 'か', romaji: 'ga', arabic: 'غا', variant: 'dakuten', example: { jp: 'がっこう', romaji: 'gakkou', ar: 'مدرسة' } },
  { char: 'ぎ', baseChar: 'き', romaji: 'gi', arabic: 'غي', variant: 'dakuten', example: { jp: 'ぎんこう', romaji: 'ginkou', ar: 'بنك' } },
  { char: 'ぐ', baseChar: 'く', romaji: 'gu', arabic: 'غو', variant: 'dakuten', example: { jp: 'ぐあい', romaji: 'guai', ar: 'حالة' } },
  { char: 'げ', baseChar: 'け', romaji: 'ge', arabic: 'غيه', variant: 'dakuten', example: { jp: 'げんき', romaji: 'genki', ar: 'بصحة ونشاط' } },
  { char: 'ご', baseChar: 'こ', romaji: 'go', arabic: 'غوه', variant: 'dakuten', example: { jp: 'ごはん', romaji: 'gohan', ar: 'أرز / وجبة' } },

  { char: 'ざ', baseChar: 'さ', romaji: 'za', arabic: 'زا', variant: 'dakuten', example: { jp: 'ざっし', romaji: 'zasshi', ar: 'مجلة' } },
  { char: 'じ', baseChar: 'し', romaji: 'ji', arabic: 'جي', variant: 'dakuten', example: { jp: 'じかん', romaji: 'jikan', ar: 'وقت' } },
  { char: 'ず', baseChar: 'す', romaji: 'zu', arabic: 'زو', variant: 'dakuten', example: { jp: 'みず', romaji: 'mizu', ar: 'ماء' } },
  { char: 'ぜ', baseChar: 'せ', romaji: 'ze', arabic: 'زيه', variant: 'dakuten', example: { jp: 'かぜ', romaji: 'kaze', ar: 'رياح' } },
  { char: 'ぞ', baseChar: 'そ', romaji: 'zo', arabic: 'زوه', variant: 'dakuten', example: { jp: 'ぞう', romaji: 'zou', ar: 'فيل' } },

  { char: 'だ', baseChar: 'た', romaji: 'da', arabic: 'دا', variant: 'dakuten', example: { jp: 'だいがく', romaji: 'daigaku', ar: 'جامعة' } },
  { char: 'ぢ', baseChar: 'ち', romaji: 'ji', arabic: 'جي', variant: 'dakuten', example: { jp: 'はなぢ', romaji: 'hanaji', ar: 'نزيف أنف' } },
  { char: 'づ', baseChar: 'つ', romaji: 'zu', arabic: 'زو', variant: 'dakuten', example: { jp: 'つづく', romaji: 'tsuzuku', ar: 'يستمر' } },
  { char: 'で', baseChar: 'て', romaji: 'de', arabic: 'ديه', variant: 'dakuten', example: { jp: 'でんわ', romaji: 'denwa', ar: 'هاتف' } },
  { char: 'ど', baseChar: 'と', romaji: 'do', arabic: 'دوه', variant: 'dakuten', example: { jp: 'まど', romaji: 'mado', ar: 'نافذة' } },

  { char: 'ば', baseChar: 'は', romaji: 'ba', arabic: 'با', variant: 'dakuten', example: { jp: 'かばん', romaji: 'kaban', ar: 'حقيبة' } },
  { char: 'び', baseChar: 'ひ', romaji: 'bi', arabic: 'بي', variant: 'dakuten', example: { jp: 'びじゅつ', romaji: 'bijutsu', ar: 'فن' } },
  { char: 'ぶ', baseChar: 'ふ', romaji: 'bu', arabic: 'بو', variant: 'dakuten', example: { jp: 'ぶどう', romaji: 'budou', ar: 'عنب' } },
  { char: 'べ', baseChar: 'へ', romaji: 'be', arabic: 'بيه', variant: 'dakuten', example: { jp: 'べんきょう', romaji: 'benkyou', ar: 'دراسة' } },
  { char: 'ぼ', baseChar: 'ほ', romaji: 'bo', arabic: 'بوه', variant: 'dakuten', example: { jp: 'ぼうし', romaji: 'boushi', ar: 'قبعة' } },

  // Hiragana Handakuten (5)
  { char: 'ぱ', baseChar: 'は', romaji: 'pa', arabic: 'پـا', variant: 'handakuten', example: { jp: 'ぱん', romaji: 'pan', ar: 'خبز' } },
  { char: 'ぴ', baseChar: 'ひ', romaji: 'pi', arabic: 'پي', variant: 'handakuten', example: { jp: 'えんぴつ', romaji: 'enpitsu', ar: 'قلم رصاص' } },
  { char: 'ぷ', baseChar: 'ふ', romaji: 'pu', arabic: 'پو', variant: 'handakuten', example: { jp: 'てんぷら', romaji: 'tenpura', ar: 'تمبورا' } },
  { char: 'ぺ', baseChar: 'へ', romaji: 'pe', arabic: 'پيه', variant: 'handakuten', example: { jp: 'ぺこぺこ', romaji: 'pekopeko', ar: 'جائع جداً' } },
  { char: 'ぽ', baseChar: 'ほ', romaji: 'po', arabic: 'پوه', variant: 'handakuten', example: { jp: 'さんぽ', romaji: 'sanpo', ar: 'نزهة مشياً' } },

  // Katakana Dakuten (20)
  { char: 'ガ', baseChar: 'カ', romaji: 'ga', arabic: 'غا', variant: 'dakuten', example: { jp: 'ガラス', romaji: 'garasu', ar: 'زجاج' } },
  { char: 'ギ', baseChar: 'キ', romaji: 'gi', arabic: 'غي', variant: 'dakuten', example: { jp: 'ギター', romaji: 'gitaa', ar: 'غيتار' } },
  { char: 'グ', baseChar: 'ク', romaji: 'gu', arabic: 'غو', variant: 'dakuten', example: { jp: 'グラス', romaji: 'gurasu', ar: 'كوب' } },
  { char: 'ゲ', baseChar: 'ケ', romaji: 'ge', arabic: 'غيه', variant: 'dakuten', example: { jp: 'ゲーム', romaji: 'geemu', ar: 'لعبة' } },
  { char: 'ゴ', baseChar: 'コ', romaji: 'go', arabic: 'غوه', variant: 'dakuten', example: { jp: 'ゴルフ', romaji: 'gorufu', ar: 'غولف' } },

  { char: 'ザ', baseChar: 'サ', romaji: 'za', arabic: 'زا', variant: 'dakuten', example: { jp: 'ピザ', romaji: 'piza', ar: 'بيتزا' } },
  { char: 'ジ', baseChar: 'シ', romaji: 'ji', arabic: 'جي', variant: 'dakuten', example: { jp: 'ジュース', romaji: 'juusu', ar: 'عصير' } },
  { char: 'ズ', baseChar: 'ス', romaji: 'zu', arabic: 'زو', variant: 'dakuten', example: { jp: 'チーズ', romaji: 'chiizu', ar: 'جبن' } },
  { char: 'ゼ', baseChar: 'セ', romaji: 'ze', arabic: 'زيه', variant: 'dakuten', example: { jp: 'ゼロ', romaji: 'zero', ar: 'صفر' } },
  { char: 'ゾ', baseChar: 'ソ', romaji: 'zo', arabic: 'زوه', variant: 'dakuten', example: { jp: 'リゾート', romaji: 'rizooto', ar: 'منتجع' } },

  { char: 'ダ', baseChar: 'タ', romaji: 'da', arabic: 'دا', variant: 'dakuten', example: { jp: 'ダンス', romaji: 'dansu', ar: 'رقص' } },
  { char: 'ヂ', baseChar: 'チ', romaji: 'ji', arabic: 'جي', variant: 'dakuten', example: { jp: 'チヂミ', romaji: 'chijimi', ar: 'فطيرة كورية' } },
  { char: 'ヅ', baseChar: 'ツ', romaji: 'zu', arabic: 'زو', variant: 'dakuten', example: { jp: 'ミヅ', romaji: 'mizu', ar: 'ماء (تهجئة قديمة)' } },
  { char: 'デ', baseChar: 'テ', romaji: 'de', arabic: 'ديه', variant: 'dakuten', example: { jp: 'デザイン', romaji: 'dezain', ar: 'تصميم' } },
  { char: 'ド', baseChar: 'ト', romaji: 'do', arabic: 'دوه', variant: 'dakuten', example: { jp: 'ドア', romaji: 'doa', ar: 'باب' } },

  { char: 'バ', baseChar: 'ハ', romaji: 'ba', arabic: 'با', variant: 'dakuten', example: { jp: 'バス', romaji: 'basu', ar: 'حافلة' } },
  { char: 'ビ', baseChar: 'ヒ', romaji: 'bi', arabic: 'بي', variant: 'dakuten', example: { jp: 'ビデオ', romaji: 'bideo', ar: 'فيديو' } },
  { char: 'ブ', baseChar: 'フ', romaji: 'bu', arabic: 'بو', variant: 'dakuten', example: { jp: 'ブーツ', romaji: 'buutsu', ar: 'حذاء طويل' } },
  { char: 'ベ', baseChar: 'ヘ', romaji: 'be', arabic: 'بيه', variant: 'dakuten', example: { jp: 'ベッド', romaji: 'beddo', ar: 'سرير' } },
  { char: 'ボ', baseChar: 'ホ', romaji: 'bo', arabic: 'بوه', variant: 'dakuten', example: { jp: 'ボール', romaji: 'booru', ar: 'كرة' } },

  // Katakana Handakuten (5)
  { char: 'パ', baseChar: 'ハ', romaji: 'pa', arabic: 'پـا', variant: 'handakuten', example: { jp: 'パン', romaji: 'pan', ar: 'خبز' } },
  { char: 'ピ', baseChar: 'ヒ', romaji: 'pi', arabic: 'پي', variant: 'handakuten', example: { jp: 'ピアノ', romaji: 'piano', ar: 'بيانو' } },
  { char: 'プ', baseChar: 'フ', romaji: 'pu', arabic: 'پو', variant: 'handakuten', example: { jp: 'プール', romaji: 'puuru', ar: 'مسبح' } },
  { char: 'ペ', baseChar: 'ヘ', romaji: 'pe', arabic: 'پيه', variant: 'handakuten', example: { jp: 'ペン', romaji: 'pen', ar: 'قلم' } },
  { char: 'ポ', baseChar: 'ホ', romaji: 'po', arabic: 'پوه', variant: 'handakuten', example: { jp: 'ポスト', romaji: 'posuto', ar: 'صندوق بريد' } },
];

const DAKUTEN_STROKES: StrokePoint[][] = [
  [[74, 15], [81, 24]],
  [[84, 13], [91, 22]],
];

const HANDAKUTEN_STROKES: StrokePoint[][] = [
  [
    [83, 13],
    [78.5, 15],
    [76.5, 19.5],
    [78.5, 24],
    [83, 26],
    [87.5, 24],
    [89.5, 19.5],
    [87.5, 15],
    [83, 13],
  ],
];

function scaleBaseStrokesForMark(strokes: StrokePoint[][]): StrokePoint[][] {
  return strokes.map((stroke) =>
    stroke.map(([x, y]) => [
      Math.round((x * 0.85 + 2) * 10) / 10,
      Math.round((y * 0.92 + 5) * 10) / 10,
    ])
  );
}

const BASE_KANA_LIST: KanaChar[] = RAW_BASE_KANA_LIST.map((item) => ({
  ...item,
  variant: 'basic',
}));

const BASE_BY_CHAR = new Map<string, KanaChar>(BASE_KANA_LIST.map((k) => [k.char, k]));

const DERIVED_KANA_LIST: KanaChar[] = DERIVED_KANA_SPECS.map((spec) => {
  const base = BASE_BY_CHAR.get(spec.baseChar)!;
  const markStrokes = spec.variant === 'dakuten' ? DAKUTEN_STROKES : HANDAKUTEN_STROKES;
  const markTip =
    spec.variant === 'dakuten'
      ? `اكتبي الحرف الأساسي ${base.char} (${base.arabic}) أولاً بالترتيب المعتاد، ثم أضيفي شرطتي الداكوتين (゛) الصغيرتين في الزاوية العليا اليمنى من اليسار لليمين.`
      : `اكتبي الحرف الأساسي ${base.char} (${base.arabic}) أولاً بالترتيب المعتاد، ثم أضيفي الدائرة الصغيرة (゜) في الزاوية العليا اليمنى لتحويل النطق إلى صوت P.`;

  return {
    char: spec.char,
    romaji: spec.romaji,
    arabic: spec.arabic,
    script: base.script,
    groupId: base.groupId,
    variant: spec.variant,
    baseChar: base.char,
    tipAr: markTip,
    example: spec.example,
    strokes: [...scaleBaseStrokesForMark(base.strokes), ...markStrokes],
  };
});

export const KANA_LIST: KanaChar[] = [...BASE_KANA_LIST, ...DERIVED_KANA_LIST];

export const KANA_BY_CHAR = new Map<string, KanaChar>(KANA_LIST.map((k) => [k.char, k]));

export const HIRAGANA_COUNT = KANA_LIST.filter((k) => k.script === 'hiragana').length;
export const KATAKANA_COUNT = KANA_LIST.filter((k) => k.script === 'katakana').length;
export const TOTAL_KANA_COUNT = KANA_LIST.length;

export function getGroupChars(groupId: string): KanaChar[] {
  const group = KANA_GROUPS.find((g) => g.id === groupId);
  if (!group) return [];
  return group.chars.map((c) => KANA_BY_CHAR.get(c)!).filter(Boolean);
}

/** Converts normalized polyline points [0..100] into a smooth SVG path string */
export function pointsToSmoothSvgPath(points: StrokePoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  if (points.length === 2) {
    return `M ${points[0][0]} ${points[0][1]} L ${points[1][0]} ${points[1][1]}`;
  }
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i][0] + points[i + 1][0]) / 2;
    const midY = (points[i][1] + points[i + 1][1]) / 2;
    d += ` Q ${points[i][0]} ${points[i][1]}, ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}
