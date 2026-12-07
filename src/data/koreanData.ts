import type { KanaChar, KanaGroup } from './kanaData';

export const KOREAN_GROUPS: KanaGroup[] = [
  {
    id: 'ko-c1',
    script: 'hangul_consonants',
    order: 1,
    titleAr: 'السواكن الأساسية 1 والمشدّدة',
    subtitleAr: 'أول 5 سواكن أساسية (ㄱ〜ㅁ) مع المشدّدة (ㄲ・ㄸ)',
    jpLabel: '자음 1',
    chars: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㄲ', 'ㄸ'],
  },
  {
    id: 'ko-c2',
    script: 'hangul_consonants',
    order: 2,
    titleAr: 'السواكن الأساسية 2 والمشدّدة',
    subtitleAr: 'خمسة سواكن شائعة (ㅂ〜ㅊ) مع المشدّدة (ㅃ・ㅆ・ㅉ)',
    jpLabel: '자음 2',
    chars: ['ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅃ', 'ㅆ', 'ㅉ'],
  },
  {
    id: 'ko-c3',
    script: 'hangul_consonants',
    order: 3,
    titleAr: 'السواكن النفَسيّة (الهائية)',
    subtitleAr: 'أربعة سواكن تُنطق مع دفعة هواء خفيفة (ㅋ・ㅌ・ㅍ・ㅎ)',
    jpLabel: '격음',
    chars: ['ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'],
  },
  {
    id: 'ko-v1',
    script: 'hangul_vowels',
    order: 1,
    titleAr: 'حروف العلة العمودية والمركّبة',
    subtitleAr: 'العلة العمودية الأساسية (ㅏ〜ㅣ) مع المركّبة (ㅐ〜ㅖ)',
    jpLabel: '세로 모음',
    chars: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅣ', 'ㅐ', 'ㅒ', 'ㅔ', 'ㅖ'],
  },
  {
    id: 'ko-v2',
    script: 'hangul_vowels',
    order: 2,
    titleAr: 'حروف العلة الأفقية',
    subtitleAr: 'خمسة حروف علة أفقية متناظرة (ㅗ〜ㅡ)',
    jpLabel: '가로 모음',
    chars: ['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'],
  },
  {
    id: 'ko-v3',
    script: 'hangul_vowels',
    order: 3,
    titleAr: 'حروف العلة المزدوجة',
    subtitleAr: 'تراكيب العلة الثنائية المستخدمة بكثرة في الكورية',
    jpLabel: '이중 모음',
    chars: ['ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ'],
  },
];

export const KOREAN_CHARS: KanaChar[] = [
  // ============== CONSONANTS (BASIC 14 + TENSE 5 = 19) ==============
  {
    char: 'ㄱ', romaji: 'g / k', arabic: 'غ / ك', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'basic',
    tipAr: 'خط واحد بزاوية قائمة: ابدئي أفقياً من اليسار لليمين ثم انزلي عمودياً للأسفل.',
    example: { jp: '가방', romaji: 'gabang', ar: 'حقيبة' },
    strokes: [[[22, 26], [76, 26], [76, 80]]],
  },
  {
    char: 'ㄴ', romaji: 'n', arabic: 'ن', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'basic',
    tipAr: 'خط واحد بزاوية قائمة للأسفل ثم يميناً (عكس ㄱ).',
    example: { jp: '나무', romaji: 'namu', ar: 'شجرة' },
    strokes: [[[24, 22], [24, 76], [80, 76]]],
  },
  {
    char: 'ㄷ', romaji: 'd / t', arabic: 'د / ت', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'basic',
    tipAr: 'خط أفقي علوي أولاً، ثم خط يشبه ㄴ ينزل عمودياً ويتجه يميناً في الأسفل.',
    example: { jp: '달', romaji: 'dal', ar: 'قمر' },
    strokes: [
      [[24, 24], [78, 24]],
      [[24, 24], [24, 78], [80, 78]],
    ],
  },
  {
    char: 'ㄹ', romaji: 'r / l', arabic: 'ر / ل', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'basic',
    tipAr: 'ابدئي بزاوية ㄱ في الأعلى، ثم خط أفقي في الوسط، وأخيراً زاوية ㄴ في الأسفل.',
    example: { jp: '라면', romaji: 'ramyeon', ar: 'رامن' },
    strokes: [
      [[22, 20], [76, 20], [76, 48]],
      [[24, 48], [76, 48]],
      [[24, 48], [24, 80], [80, 80]],
    ],
  },
  {
    char: 'ㅁ', romaji: 'm', arabic: 'م', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'basic',
    tipAr: 'مربع متوازن من 3 خطوط: عمود أيسر، ثم سقف وعمود أيمن، وأخيراً القاعدة السفلية.',
    example: { jp: '물', romaji: 'mul', ar: 'ماء' },
    strokes: [
      [[24, 24], [24, 78]],
      [[24, 24], [76, 24], [76, 78]],
      [[24, 78], [76, 78]],
    ],
  },
  {
    char: 'ㄲ', romaji: 'kk', arabic: 'كّ (مشدّدة)', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'tense', baseChar: 'ㄱ',
    tipAr: 'اكتبي الحرف الأساسي ㄱ مرتين متجاورتين بمسافة متوازنة لتشديد الصوت.',
    example: { jp: '꽃', romaji: 'kkot', ar: 'زهرة' },
    strokes: [
      [[14, 26], [46, 26], [46, 78]],
      [[54, 26], [86, 26], [86, 78]],
    ],
  },
  {
    char: 'ㄸ', romaji: 'tt', arabic: 'تّ (مشدّدة)', script: 'hangul_consonants', groupId: 'ko-c1', variant: 'tense', baseChar: 'ㄷ',
    tipAr: 'ارسمي حرف ㄷ الصغير على اليسار ثم كرّريه بجانبه على اليمين.',
    example: { jp: '딸기', romaji: 'ttalgi', ar: 'فراولة' },
    strokes: [
      [[14, 26], [46, 26]],
      [[14, 26], [14, 76], [46, 76]],
      [[54, 26], [86, 26]],
      [[54, 26], [54, 76], [86, 76]],
    ],
  },

  {
    char: 'ㅂ', romaji: 'b / p', arabic: 'ب', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'basic',
    tipAr: 'عمودان متوازيان من الأعلى للأسفل، ثم خط أفقي في الوسط، وأخيراً القاعدة السفلية.',
    example: { jp: '바다', romaji: 'bada', ar: 'بحر' },
    strokes: [
      [[26, 20], [26, 80]],
      [[74, 20], [74, 80]],
      [[26, 50], [74, 50]],
      [[26, 80], [74, 80]],
    ],
  },
  {
    char: 'ㅅ', romaji: 's', arabic: 'س', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'basic',
    tipAr: 'خط مائل ينزل من القمة لليسار، يتفرّع منه خط مائل ثانٍ من الوسط نحو اليمين.',
    example: { jp: '사랑', romaji: 'sarang', ar: 'حُب' },
    strokes: [
      [[52, 20], [38, 52], [20, 80]],
      [[48, 46], [66, 64], [82, 80]],
    ],
  },
  {
    char: 'ㅇ', romaji: 'ng / silent', arabic: 'صامت / نغ', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'basic',
    tipAr: 'دائرة كاملة متوازنة تُرسم بخط واحد متصل من القمة عكس عقارب الساعة.',
    example: { jp: '우유', romaji: 'uyu', ar: 'حليب' },
    strokes: [
      [[50, 22], [30, 30], [22, 50], [30, 70], [50, 78], [70, 70], [78, 50], [70, 30], [50, 22]],
    ],
  },
  {
    char: 'ㅈ', romaji: 'j', arabic: 'ج', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'basic',
    tipAr: 'سقف أفقي ينزل مائلاً نحو اليسار، ثم خط مائل قصير من الوسط نحو اليمين.',
    example: { jp: '집', romaji: 'jip', ar: 'منزل' },
    strokes: [
      [[22, 26], [78, 26], [48, 56], [22, 80]],
      [[50, 52], [78, 80]],
    ],
  },
  {
    char: 'ㅊ', romaji: 'ch', arabic: 'تش', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'basic',
    tipAr: 'شرطة علوية قصيرة في القمة، وتحتها شكل حرف ㅈ بنفس الترتيب.',
    example: { jp: '차', romaji: 'cha', ar: 'شاي' },
    strokes: [
      [[42, 16], [58, 16]],
      [[22, 32], [78, 32], [48, 60], [22, 82]],
      [[50, 56], [78, 82]],
    ],
  },
  {
    char: 'ㅃ', romaji: 'pp', arabic: 'پّ (مشدّدة)', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'tense', baseChar: 'ㅂ',
    tipAr: 'ارسمي حرف ㅂ مضاعفاً مرتين متجاورتين بدقة وتوازن.',
    example: { jp: '빵', romaji: 'ppang', ar: 'خبز' },
    strokes: [
      [[14, 24], [14, 78]],
      [[44, 24], [44, 78]],
      [[14, 52], [44, 52]],
      [[14, 78], [44, 78]],
      [[56, 24], [56, 78]],
      [[86, 24], [86, 78]],
      [[56, 52], [86, 52]],
      [[56, 78], [86, 78]],
    ],
  },
  {
    char: 'ㅆ', romaji: 'ss', arabic: 'سّ (مشدّدة)', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'tense', baseChar: 'ㅅ',
    tipAr: 'اكتبي حرف ㅅ مرتين متجاورتين لنطق سين مشدّدة.',
    example: { jp: '쌀', romaji: 'ssal', ar: 'أرز' },
    strokes: [
      [[32, 22], [14, 78]],
      [[30, 48], [46, 78]],
      [[68, 22], [52, 78]],
      [[66, 48], [86, 78]],
    ],
  },
  {
    char: 'ㅉ', romaji: 'jj', arabic: 'جّ (مشدّدة)', script: 'hangul_consonants', groupId: 'ko-c2', variant: 'tense', baseChar: 'ㅈ',
    tipAr: 'ارسمي حرف ㅈ مرتين متجاورتين بنفس الارتفاع.',
    example: { jp: '찌개', romaji: 'jjigae', ar: 'حساء كوري' },
    strokes: [
      [[12, 28], [46, 28], [16, 78]],
      [[30, 52], [46, 78]],
      [[54, 28], [88, 28], [58, 78]],
      [[72, 52], [88, 78]],
    ],
  },

  {
    char: 'ㅋ', romaji: 'k', arabic: 'ك (نفَسيّة)', script: 'hangul_consonants', groupId: 'ko-c3', variant: 'basic',
    tipAr: 'ابدئي بحرف ㄱ ثم أضيفي خطاً أفقياً في المنتصف.',
    example: { jp: '커피', romaji: 'keopi', ar: 'قهوة' },
    strokes: [
      [[22, 24], [76, 24], [76, 80]],
      [[24, 52], [74, 52]],
    ],
  },
  {
    char: 'ㅌ', romaji: 't', arabic: 'ت (نفَسيّة)', script: 'hangul_consonants', groupId: 'ko-c3', variant: 'basic',
    tipAr: 'خط أفقي علوي، ثم أوسط، ثم عمود أيسر وقاعدة سفلية مثل E.',
    example: { jp: '토끼', romaji: 'tokki', ar: 'أرنب' },
    strokes: [
      [[24, 22], [78, 22]],
      [[24, 50], [74, 50]],
      [[24, 22], [24, 78], [80, 78]],
    ],
  },
  {
    char: 'ㅍ', romaji: 'p', arabic: 'پ (نفَسيّة)', script: 'hangul_consonants', groupId: 'ko-c3', variant: 'basic',
    tipAr: 'سقف أفقي علوي، ثم عمودان متوازيان في الوسط، وأخيراً قاعدة أفقية سفلية.',
    example: { jp: '포도', romaji: 'podo', ar: 'عنب' },
    strokes: [
      [[20, 26], [80, 26]],
      [[36, 26], [36, 76]],
      [[64, 26], [64, 76]],
      [[20, 76], [80, 76]],
    ],
  },
  {
    char: 'ㅎ', romaji: 'h', arabic: 'هـ', script: 'hangul_consonants', groupId: 'ko-c3', variant: 'basic',
    tipAr: 'شرطة علوية قصيرة، تحتها خط أفقي أطول، وأسفلهما دائرة كاملة.',
    example: { jp: '하늘', romaji: 'haneul', ar: 'سماء' },
    strokes: [
      [[42, 16], [58, 16]],
      [[22, 30], [78, 30]],
      [[50, 44], [34, 50], [28, 64], [34, 78], [50, 84], [66, 78], [72, 64], [66, 50], [50, 44]],
    ],
  },

  // ============== VOWELS (BASIC 10 + COMPOUND 11 = 21) ==============
  {
    char: 'ㅏ', romaji: 'a', arabic: 'آ', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'basic',
    tipAr: 'عمود طويل من الأعلى للأسفل، تخرج منه شرطة قصيرة نحو اليمين من المنتصف.',
    example: { jp: '아침', romaji: 'achim', ar: 'صباح' },
    strokes: [
      [[42, 16], [42, 84]],
      [[42, 50], [74, 50]],
    ],
  },
  {
    char: 'ㅑ', romaji: 'ya', arabic: 'يا', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'basic',
    tipAr: 'عمود طويل ثم شرطتان متوازيتان تتجهان لليمين (إضافة شرطة تعني صوت Y).',
    example: { jp: '야구', romaji: 'yagu', ar: 'بيسبول' },
    strokes: [
      [[42, 16], [42, 84]],
      [[42, 38], [74, 38]],
      [[42, 62], [74, 62]],
    ],
  },
  {
    char: 'ㅓ', romaji: 'eo', arabic: 'أو خفيفة', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'basic',
    tipAr: 'شرطة أفقية قصيرة من اليسار نحو الوسط، ثم عمود طويل من الأعلى للأسفل (عكس ㅏ).',
    example: { jp: '어머니', romaji: 'eomeoni', ar: 'أم' },
    strokes: [
      [[26, 50], [58, 50]],
      [[58, 16], [58, 84]],
    ],
  },
  {
    char: 'ㅕ', romaji: 'yeo', arabic: 'يو خفيفة', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'basic',
    tipAr: 'شرطتان قصيرتان على اليسار ثم عمود طويل على اليمين.',
    example: { jp: '여름', romaji: 'yeoreum', ar: 'صيف' },
    strokes: [
      [[26, 38], [58, 38]],
      [[26, 62], [58, 62]],
      [[58, 16], [58, 84]],
    ],
  },
  {
    char: 'ㅣ', romaji: 'i', arabic: 'إي', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'basic',
    tipAr: 'خط عمودي مستقيم واحد من الأعلى إلى الأسفل في منتصف المربع.',
    example: { jp: '이름', romaji: 'ireum', ar: 'اسم' },
    strokes: [[[50, 16], [50, 84]]],
  },
  {
    char: 'ㅐ', romaji: 'ae', arabic: 'إيه (مفتوحة)', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'compound', baseChar: 'ㅏ',
    tipAr: 'دمج ㅏ مع ㅣ: عمود أيسر، شرطة أفقية للوسط، ثم عمود أيمن موازٍ.',
    example: { jp: '개', romaji: 'gae', ar: 'كلب' },
    strokes: [
      [[34, 16], [34, 84]],
      [[34, 50], [64, 50]],
      [[64, 16], [64, 84]],
    ],
  },
  {
    char: 'ㅒ', romaji: 'yae', arabic: 'ييه (مفتوحة)', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'compound', baseChar: 'ㅑ',
    tipAr: 'دمج ㅑ مع ㅣ: عمود أيسر، شرطتان متوازيتان في الوسط، ثم عمود أيمن.',
    example: { jp: '얘기', romaji: 'yaegi', ar: 'قصة / حديث' },
    strokes: [
      [[34, 16], [34, 84]],
      [[34, 40], [64, 40]],
      [[34, 60], [64, 60]],
      [[64, 16], [64, 84]],
    ],
  },
  {
    char: 'ㅔ', romaji: 'e', arabic: 'إيه', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'compound', baseChar: 'ㅓ',
    tipAr: 'دمج ㅓ مع ㅣ: شرطة قصيرة لليسار، ثم عمود أوسط، ثم عمود أيمن موازٍ.',
    example: { jp: '세계', romaji: 'segye', ar: 'العالم' },
    strokes: [
      [[22, 50], [48, 50]],
      [[48, 16], [48, 84]],
      [[72, 16], [72, 84]],
    ],
  },
  {
    char: 'ㅖ', romaji: 'ye', arabic: 'ييه', script: 'hangul_vowels', groupId: 'ko-v1', variant: 'compound', baseChar: 'ㅕ',
    tipAr: 'دمج ㅕ مع ㅣ: شرطتان على اليسار ثم عمودان متوازيان على اليمين.',
    example: { jp: '예쁘다', romaji: 'yeppeuda', ar: 'جميل' },
    strokes: [
      [[22, 40], [48, 40]],
      [[22, 60], [48, 60]],
      [[48, 16], [48, 84]],
      [[72, 16], [72, 84]],
    ],
  },

  {
    char: 'ㅗ', romaji: 'o', arabic: 'أوه', script: 'hangul_vowels', groupId: 'ko-v2', variant: 'basic',
    tipAr: 'شرطة عمودية قصيرة في الأعلى، وتحتها خط أفقي طويل من اليسار لليمين.',
    example: { jp: '오늘', romaji: 'oneul', ar: 'اليوم' },
    strokes: [
      [[50, 26], [50, 62]],
      [[18, 62], [82, 62]],
    ],
  },
  {
    char: 'ㅛ', romaji: 'yo', arabic: 'يو', script: 'hangul_vowels', groupId: 'ko-v2', variant: 'basic',
    tipAr: 'شرطتان عموديتان متوازيتان فوق خط أفقي طويل.',
    example: { jp: '요리', romaji: 'yori', ar: 'طبخ' },
    strokes: [
      [[38, 26], [38, 62]],
      [[62, 26], [62, 62]],
      [[18, 62], [82, 62]],
    ],
  },
  {
    char: 'ㅜ', romaji: 'u', arabic: 'أو', script: 'hangul_vowels', groupId: 'ko-v2', variant: 'basic',
    tipAr: 'خط أفقي طويل في الأعلى، تنزل منه شرطة عمودية قصيرة للأسفل (عكس ㅗ).',
    example: { jp: '우산', romaji: 'usan', ar: 'مظلة' },
    strokes: [
      [[18, 38], [82, 38]],
      [[50, 38], [50, 74]],
    ],
  },
  {
    char: 'ㅠ', romaji: 'yu', arabic: 'يو (مضمومة)', script: 'hangul_vowels', groupId: 'ko-v2', variant: 'basic',
    tipAr: 'خط أفقي طويل في الأعلى وتنزل تحته شرطتان عموديتان متوازيتان.',
    example: { jp: '유리', romaji: 'yuri', ar: 'زجاج' },
    strokes: [
      [[18, 38], [82, 38]],
      [[38, 38], [38, 74]],
      [[62, 38], [62, 74]],
    ],
  },
  {
    char: 'ㅡ', romaji: 'eu', arabic: 'إو (مسطّحة)', script: 'hangul_vowels', groupId: 'ko-v2', variant: 'basic',
    tipAr: 'خط أفقي مستقيم واحد من اليسار إلى اليمين في وسط المربع.',
    example: { jp: '음악', romaji: 'eumak', ar: 'موسيقى' },
    strokes: [[[16, 50], [84, 50]]],
  },

  {
    char: 'ㅘ', romaji: 'wa', arabic: 'وا', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅗ',
    tipAr: 'ارسمي ㅗ في اليسار/الأسفل أولاً ثم أضيفي ㅏ على اليمين.',
    example: { jp: '과일', romaji: 'gwail', ar: 'فاكهة' },
    strokes: [
      [[36, 40], [36, 68]],
      [[16, 68], [58, 68]],
      [[64, 18], [64, 84]],
      [[64, 50], [84, 50]],
    ],
  },
  {
    char: 'ㅙ', romaji: 'wae', arabic: 'ويه', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅗ',
    tipAr: 'دمج ㅗ مع ㅐ: ارسمي ㅗ أولاً ثم عمودي ㅐ على اليمين.',
    example: { jp: '왜', romaji: 'wae', ar: 'لماذا' },
    strokes: [
      [[32, 42], [32, 68]],
      [[14, 68], [52, 68]],
      [[58, 18], [58, 84]],
      [[58, 50], [78, 50]],
      [[78, 18], [78, 84]],
    ],
  },
  {
    char: 'ㅚ', romaji: 'oe', arabic: 'ويه (خفيفة)', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅗ',
    tipAr: 'دمج ㅗ مع ㅣ: ارسمي ㅗ ثم عمود ㅣ على اليمين.',
    example: { jp: '외국', romaji: 'oeguk', ar: 'خارج البلاد' },
    strokes: [
      [[38, 40], [38, 68]],
      [[16, 68], [62, 68]],
      [[72, 18], [72, 84]],
    ],
  },
  {
    char: 'ㅝ', romaji: 'wo', arabic: 'ووه', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅜ',
    tipAr: 'دمج ㅜ مع ㅓ: ارسمي ㅜ أولاً ثم شرطة وعمود ㅓ على اليمين.',
    example: { jp: '원', romaji: 'won', ar: 'وون (العملة الكورية)' },
    strokes: [
      [[14, 34], [58, 34]],
      [[36, 34], [36, 68]],
      [[54, 56], [76, 56]],
      [[76, 18], [76, 84]],
    ],
  },
  {
    char: 'ㅞ', romaji: 'we', arabic: 'ويه', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅜ',
    tipAr: 'دمج ㅜ مع ㅔ: ارسمي ㅜ ثم ㅔ على اليمين.',
    example: { jp: '웨딩', romaji: 'weding', ar: 'زفاف' },
    strokes: [
      [[12, 34], [52, 34]],
      [[32, 34], [32, 66]],
      [[48, 56], [66, 56]],
      [[66, 18], [66, 84]],
      [[82, 18], [82, 84]],
    ],
  },
  {
    char: 'ㅟ', romaji: 'wi', arabic: 'وي', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅜ',
    tipAr: 'دمج ㅜ مع ㅣ: ارسمي ㅜ ثم عمود ㅣ على اليمين.',
    example: { jp: '위', romaji: 'wi', ar: 'فوق / أعلى' },
    strokes: [
      [[16, 36], [62, 36]],
      [[38, 36], [38, 72]],
      [[74, 18], [74, 84]],
    ],
  },
  {
    char: 'ㅢ', romaji: 'ui', arabic: 'إوي', script: 'hangul_vowels', groupId: 'ko-v3', variant: 'compound', baseChar: 'ㅡ',
    tipAr: 'خط أفقي ㅡ يلتقي بعمود طويل ㅣ على اليمين.',
    example: { jp: '의자', romaji: 'uija', ar: 'كرسي' },
    strokes: [
      [[16, 64], [64, 64]],
      [[74, 18], [74, 84]],
    ],
  },
];
