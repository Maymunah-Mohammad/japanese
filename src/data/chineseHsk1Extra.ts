import type { KanaChar, KanaGroup, StrokePoint } from './kanaData';

export const CHINESE_HSK1_EXTRA_GROUPS: KanaGroup[] = [
  {
    id: 'zh-pronouns',
    script: 'hanzi',
    order: 7,
    titleAr: 'الضمائر وأدوات الاستفهام',
    subtitleAr: 'الضمائر الأساسية وأسئلة من وماذا وأين وكم في HSK 1',
    jpLabel: '代词',
    chars: ['她', '们', '这', '那', '哪', '谁', '什', '么', '几', '呢'],
  },
  {
    id: 'zh-particles',
    script: 'hanzi',
    order: 8,
    titleAr: 'أدوات القواعد والربط',
    subtitleAr: 'أكثر الأدوات شيوعاً لبناء الجمل والأسئلة والنفي',
    jpLabel: '助词',
    chars: ['的', '了', '吗', '没', '在', '和', '都', '很', '太', '个'],
  },
  {
    id: 'zh-time',
    script: 'hanzi',
    order: 9,
    titleAr: 'الوقت والأيام والساعات',
    subtitleAr: 'رموز اليوم والأمس والغد والساعات والدقائق',
    jpLabel: '时间',
    chars: ['年', '今', '明', '昨', '午', '时', '候', '点', '分', '钟'],
  },
  {
    id: 'zh-calendar',
    script: 'hanzi',
    order: 10,
    titleAr: 'التقويم والعمر والكمّيات',
    subtitleAr: 'أيام الأسبوع والعمر والصفر والكثرة والقلّة',
    jpLabel: '星期',
    chars: ['星', '期', '现', '岁', '号', '零', '些', '多', '少', '本'],
  },
  {
    id: 'zh-family',
    script: 'hanzi',
    order: 11,
    titleAr: 'العائلة والألقاب والمهن',
    subtitleAr: 'الأب والأم والأصدقاء والمعلمون والأطباء',
    jpLabel: '称呼',
    chars: ['爸', '妈', '儿', '姐', '先', '朋', '师', '老', '同', '医'],
  },
  {
    id: 'zh-courtesy',
    script: 'hanzi',
    order: 12,
    titleAr: 'التحيات واللطف والمحادثة',
    subtitleAr: 'رموز الشكر والاعتذار والوداع والترحيب',
    jpLabel: '礼貌',
    chars: ['请', '谢', '对', '起', '客', '气', '喂', '再', '关', '系'],
  },
  {
    id: 'zh-verbs1',
    script: 'hanzi',
    order: 13,
    titleAr: 'أفعال التواصل والتعلّم',
    subtitleAr: 'النظر والاستماع والتحدث والقراءة والكتابة والتعارف',
    jpLabel: '动词',
    chars: ['看', '见', '听', '说', '读', '写', '叫', '认', '识', '习'],
  },
  {
    id: 'zh-verbs2',
    script: 'hanzi',
    order: 14,
    titleAr: 'أفعال الحركة والعمل اليومي',
    subtitleAr: 'العمل والجلوس والسكن والعودة والفتح والشراء',
    jpLabel: '行动',
    chars: ['做', '作', '工', '坐', '住', '回', '出', '开', '打', '买'],
  },
  {
    id: 'zh-modals',
    script: 'hanzi',
    order: 15,
    titleAr: 'القدرة والرغبة والمشاعر',
    subtitleAr: 'التعبير عن الاستطاعة والإعجاب والفرح وكيفية الحال',
    jpLabel: '情态',
    chars: ['能', '会', '想', '喜', '欢', '高', '兴', '怎', '样', '睡'],
  },
  {
    id: 'zh-food',
    script: 'hanzi',
    order: 16,
    titleAr: 'الطعام والشراب والمطعم',
    subtitleAr: 'الأكل والشرب والشاي والأرز والفواكه والمطاعم',
    jpLabel: '饮食',
    chars: ['吃', '喝', '茶', '菜', '米', '饭', '苹', '果', '杯', '馆'],
  },
  {
    id: 'zh-places',
    script: 'hanzi',
    order: 17,
    titleAr: 'الأماكن والمدن والمؤسسات',
    subtitleAr: 'الدول والمدرسة والمستشفى والمتجر والمحطة',
    jpLabel: '地点',
    chars: ['国', '北', '京', '校', '院', '商', '店', '站', '里', '面'],
  },
  {
    id: 'zh-position',
    script: 'hanzi',
    order: 18,
    titleAr: 'الجهات والطقس والحيوانات',
    subtitleAr: 'الأمام والخلف والشرق والغرب والطقس والحيوانات الأليفة',
    jpLabel: '位置',
    chars: ['前', '后', '东', '西', '冷', '热', '雨', '狗', '猫', '觉'],
  },
  {
    id: 'zh-tech',
    script: 'hanzi',
    order: 19,
    titleAr: 'الأجهزة والمنزل والملابس',
    subtitleAr: 'الحاسوب والتلفاز والهاتف والأثاث والملابس',
    jpLabel: '生活',
    chars: ['电', '脑', '视', '影', '话', '桌', '椅', '衣', '服', '字'],
  },
  {
    id: 'zh-travel',
    script: 'hanzi',
    order: 20,
    titleAr: 'السفر واللغة والمال والوصف',
    subtitleAr: 'الطائرة والمال واللغة الصينية والجمال والأسماء',
    jpLabel: '出行',
    chars: ['飞', '机', '租', '钱', '块', '汉', '语', '漂', '亮', '名'],
  },
];

interface CompactHanziSpec {
  char: string;
  romaji: string;
  arabic: string;
  en: string;
  groupId: string;
  variant?: 'radical' | 'hsk1';
  tipAr: string;
  exJp: string;
  exRomaji: string;
  exAr: string;
  exEn: string;
}

const FALLBACK_STROKE: StrokePoint[][] = [[[24, 50], [76, 50]]];

const SPECS: CompactHanziSpec[] = [
  // ============== 7. PRONOUNS & QUESTIONS (10) ==============
  {
    char: '她', romaji: 'tā', arabic: 'هي (تا)', en: 'She / Her', groupId: 'zh-pronouns',
    tipAr: 'جذر المرأة (女) على اليسار متبوعاً برمز 也 المتزن على اليمين.',
    exJp: '她们', exRomaji: 'tā men', exAr: 'هنّ', exEn: 'They (female)',
  },
  {
    char: '们', romaji: 'men', arabic: 'لاحقة الجمع (من)', en: 'Plural suffix', groupId: 'zh-pronouns',
    tipAr: 'جذر الإنسان (亻) على اليسار مع رمز الباب (门) على اليمين.',
    exJp: '你们', exRomaji: 'nǐ men', exAr: 'أنتم', exEn: 'You (plural)',
  },
  {
    char: '这', romaji: 'zhè', arabic: 'هذا / هذه (جِه)', en: 'This', groupId: 'zh-pronouns',
    tipAr: 'ابدئي بكتابة الجزء الداخلي (文) أولاً ثم أحيطيه بمسار المشي (辶) أخيراً.',
    exJp: '这个', exRomaji: 'zhè gè', exAr: 'هذا الشيء', exEn: 'This one',
  },
  {
    char: '那', romaji: 'nà', arabic: 'ذلك / تلك (نا)', en: 'That', groupId: 'zh-pronouns',
    tipAr: 'الجزء الأيسر بخطين أفقيين ومنحنى، ثم أذن اليمين (阝) في النهاية.',
    exJp: '那个', exRomaji: 'nà gè', exAr: 'ذلك الشيء', exEn: 'That one',
  },
  {
    char: '哪', romaji: 'nǎ', arabic: 'أيّ / أين (نا)', en: 'Which / Where', groupId: 'zh-pronouns',
    tipAr: 'مربع الفم (口) الصغير على اليسار يتبعه رمز 那 كاملاً على اليمين.',
    exJp: '哪儿', exRomaji: 'nǎr', exAr: 'أين', exEn: 'Where',
  },
  {
    char: '谁', romaji: 'shéi', arabic: 'مَن (شيه)', en: 'Who', groupId: 'zh-pronouns',
    tipAr: 'جذر الكلام (讠) يساراً، ثم رمز الطائر (隹) بخطوطه الأفقية الأربعة يميناً.',
    exJp: '是谁', exRomaji: 'shì shéi', exAr: 'من هذا؟', exEn: 'Who is it?',
  },
  {
    char: '什', romaji: 'shén', arabic: 'ما / جزء من ماذا (شن)', en: 'What (part of 什么)', groupId: 'zh-pronouns',
    tipAr: 'جذر الإنسان (亻) على اليسار وبجانبه الرقم عشرة (十) بوضوح.',
    exJp: '什么', exRomaji: 'shén me', exAr: 'ماذا', exEn: 'What',
  },
  {
    char: '么', romaji: 'me', arabic: 'أداة استفهام (مِه)', en: 'Interrogative suffix', groupId: 'zh-pronouns',
    tipAr: 'شرطة مائلة علوية، ثم زاوية مثلثة (厶) مع نقطة أخيرة على اليمين.',
    exJp: '怎么', exRomaji: 'zěn me', exAr: 'كيف', exEn: 'How',
  },
  {
    char: '几', romaji: 'jǐ', arabic: 'كم / بضع (جي)', en: 'How many / Several', groupId: 'zh-pronouns', variant: 'radical',
    tipAr: 'خطان رشيقان فقط: منحنى أيسر نازل ثم سقف ينزل وينعطف يميناً بخطاف.',
    exJp: '几个', exRomaji: 'jǐ gè', exAr: 'كم عدداً', exEn: 'How many',
  },
  {
    char: '呢', romaji: 'ne', arabic: 'وماذا عن... (نِه)', en: 'Question particle', groupId: 'zh-pronouns',
    tipAr: 'مربع الفم (口) يساراً، ثم 尼 (سقف 尸 وتحته 匕) على اليمين.',
    exJp: '你呢', exRomaji: 'nǐ ne', exAr: 'وأنت؟', exEn: 'And you?',
  },

  // ============== 8. PARTICLES & CONNECTORS (10) ==============
  {
    char: '的', romaji: 'de', arabic: 'أداة الملكية والوصف (دِه)', en: 'Possessive particle', groupId: 'zh-particles',
    tipAr: 'ارسمي الأبيض (白) على اليسار، ثم 勺 بقوسه ونقطته الداخلية على اليمين.',
    exJp: '我的', exRomaji: 'wǒ de', exAr: 'خاصتي / لي', exEn: 'My / Mine',
  },
  {
    char: '了', romaji: 'le', arabic: 'أداة اكتمال الفعل (لِه)', en: 'Completed action particle', groupId: 'zh-particles',
    tipAr: 'مثل رمز 子 لكن بدون الخط الأفقي: زاوية علوية ثم عمود مقوّس بخطاف.',
    exJp: '好了', exRomaji: 'hǎo le', exAr: 'انتهى / حسناً', exEn: 'All done / Okay',
  },
  {
    char: '吗', romaji: 'ma', arabic: 'هل (للسؤال) (ما)', en: 'Yes/no question particle', groupId: 'zh-particles',
    tipAr: 'مربع الفم (口) على اليسار، وبجانبه رمز الحصان (马) بثلاثة خطوط.',
    exJp: '好吗', exRomaji: 'hǎo ma', exAr: 'هل هذا جيد؟', exEn: 'Is it okay?',
  },
  {
    char: '没', romaji: 'méi', arabic: 'ليس / لم (ميه)', en: 'Not / Have not', groupId: 'zh-particles',
    tipAr: 'ثلاث نقاط الماء (氵) يساراً، ثم 几 فوق 又 على الجانب الأيمن.',
    exJp: '没关系', exRomaji: 'méi guān xi', exAr: 'لا بأس', exEn: 'It does not matter',
  },
  {
    char: '在', romaji: 'zài', arabic: 'في / يوجد عند (تزاي)', en: 'At / In / On', groupId: 'zh-particles',
    tipAr: 'خط أفقي، مائل يساراً، عمود قصير، ثم رمز التراب (土) في الأسفل يميناً.',
    exJp: '在家', exRomaji: 'zài jiā', exAr: 'في المنزل', exEn: 'At home',
  },
  {
    char: '和', romaji: 'hé', arabic: 'و / مع (هِه)', en: 'And / With', groupId: 'zh-particles',
    tipAr: 'رمز الحبوب (禾) على اليسار، وبجانبه مربع الفم (口) الصغير يميناً.',
    exJp: '我和你', exRomaji: 'wǒ hé nǐ', exAr: 'أنا وأنت', exEn: 'You and me',
  },
  {
    char: '都', romaji: 'dōu', arabic: 'جميعاً / كل (دوه)', en: 'All / Both', groupId: 'zh-particles',
    tipAr: 'اكتبي 者 على اليسار بالتدرج من الأعلى للأسفل، ثم أذن اليمين (阝).',
    exJp: '都是', exRomaji: 'dōu shì', exAr: 'كلهم كذلك', exEn: 'All are',
  },
  {
    char: '很', romaji: 'hěn', arabic: 'جداً (هين)', en: 'Very', groupId: 'zh-particles',
    tipAr: 'جذر الخطوة (彳) يساراً، ثم رمز 艮 بانتظام عموده وشرطتيه يميناً.',
    exJp: '很好', exRomaji: 'hěn hǎo', exAr: 'جيد جداً', exEn: 'Very good',
  },
  {
    char: '太', romaji: 'tài', arabic: 'جداً / للغاية (تاي)', en: 'Too / Extremely', groupId: 'zh-particles',
    tipAr: 'رمز كبير (大) كاملاً أولاً، ثم نقطة واضحة واحدة في الأسفل بالمنتصف.',
    exJp: '太好了', exRomaji: 'tài hǎo le', exAr: 'رائع جداً!', exEn: 'Great!',
  },
  {
    char: '个', romaji: 'gè', arabic: 'أداة عدّ عامة (غِه)', en: 'General measure word', groupId: 'zh-particles',
    tipAr: 'سقف 人 مفتوح في الأعلى، وتحته خط عمودي واحد مستقيم في الوسط.',
    exJp: '一个人', exRomaji: 'yī gè rén', exAr: 'شخص واحد', exEn: 'One person',
  },

  // ============== 9. TIME & HOURS (10) ==============
  {
    char: '年', romaji: 'nián', arabic: 'سنة / عام (نيان)', en: 'Year', groupId: 'zh-time',
    tipAr: 'شرطة مائلة، أفقي علوي، أفقي أوسط، عمود يسار قصير، قاعدة عريضة، وعمود وسطي أخيراً.',
    exJp: '今年', exRomaji: 'jīn nián', exAr: 'هذه السنة', exEn: 'This year',
  },
  {
    char: '今', romaji: 'jīn', arabic: 'الآن / هذا اليوم (جين)', en: 'Now / Today', groupId: 'zh-time',
    tipAr: 'سقف 人 عريض، تحته نقطة قصيرة، ثم زاوية أفقية مائلة للأسفل.',
    exJp: '今天', exRomaji: 'jīn tiān', exAr: 'اليوم', exEn: 'Today',
  },
  {
    char: '明', romaji: 'míng', arabic: 'غداً / مشرق (مينغ)', en: 'Bright / Tomorrow', groupId: 'zh-time',
    tipAr: 'يجمع الشمس (日) على اليسار والقمر (月) على اليمين جنباً إلى جنب.',
    exJp: '明天', exRomaji: 'míng tiān', exAr: 'غداً', exEn: 'Tomorrow',
  },
  {
    char: '昨', romaji: 'zuó', arabic: 'الأمس (تزووه)', en: 'Yesterday', groupId: 'zh-time',
    tipAr: 'رمز الشمس (日) النحيف على اليسار، ثم 乍 على اليمين.',
    exJp: '昨天', exRomaji: 'zuó tiān', exAr: 'أمس', exEn: 'Yesterday',
  },
  {
    char: '午', romaji: 'wǔ', arabic: 'الظهيرة (وو)', en: 'Noon', groupId: 'zh-time',
    tipAr: 'شرطة مائلة صغيرة، خطان أفقيان، ثم عمود مستقيم يقطعهما من الوسط.',
    exJp: '中午', exRomaji: 'zhōng wǔ', exAr: 'الظهر', exEn: 'Noon',
  },
  {
    char: '时', romaji: 'shí', arabic: 'وقت / ساعة (شِه)', en: 'Time / Hour', groupId: 'zh-time',
    tipAr: 'رمز الشمس (日) على اليسار متبوعاً برمز القياس (寸) على اليمين.',
    exJp: '时候', exRomaji: 'shí hou', exAr: 'وقت / حين', exEn: 'Moment / Time',
  },
  {
    char: '候', romaji: 'hòu', arabic: 'وقت / انتظار (هوه)', en: 'Time / Wait', groupId: 'zh-time',
    tipAr: 'جذر الإنسان (亻) وعمود صغير فاصل، ثم الجزء الأيمن بترتيب من الأعلى للأسفل.',
    exJp: '什么时候', exRomaji: 'shén me shí hou', exAr: 'متى', exEn: 'When',
  },
  {
    char: '点', romaji: 'diǎn', arabic: 'الساعة / نقطة / قليل (ديان)', en: "O'clock / Dot / A bit", groupId: 'zh-time',
    tipAr: 'اكتبي 占 في الأعلى، ثم أربع نقاط متوازنة (灬) في القاعدة من اليسار لليمين.',
    exJp: '一点儿', exRomaji: 'yī diǎnr', exAr: 'قليلاً', exEn: 'A little bit',
  },
  {
    char: '分', romaji: 'fēn', arabic: 'دقيقة / يقسّم (فين)', en: 'Minute / Divide', groupId: 'zh-time',
    tipAr: 'الرقم ثمانية (八) في الأعلى، وتحته رمز السكين (刀) بالمنتصف.',
    exJp: '分钟', exRomaji: 'fēn zhōng', exAr: 'دقيقة', exEn: 'Minute',
  },
  {
    char: '钟', romaji: 'zhōng', arabic: 'ساعة / جرس (جونغ)', en: 'Clock / Bell', groupId: 'zh-time',
    tipAr: 'جذر المعدن (钅) على اليسار، وبجانبه رمز الوسط (中) على اليمين.',
    exJp: '十分钟', exRomaji: 'shí fēn zhōng', exAr: 'عشر دقائق', exEn: 'Ten minutes',
  },

  // ============== 10. CALENDAR, AGE & QUANTITIES (10) ==============
  {
    char: '星', romaji: 'xīng', arabic: 'نجم / أسبوع (شينغ)', en: 'Star / Week', groupId: 'zh-calendar',
    tipAr: 'رمز الشمس (日) في الأعلى، وتحته رمز الحياة (生) بوضوح.',
    exJp: '星期', exRomaji: 'xīng qī', exAr: 'أسبوع', exEn: 'Week',
  },
  {
    char: '期', romaji: 'qī', arabic: 'فترة / موعد (تشي)', en: 'Period / Term', groupId: 'zh-calendar',
    tipAr: 'اكتبي 其 على اليسار بخطوطه الأفقية المتوازية، ثم رمز القمر (月) يميناً.',
    exJp: '星期一', exRomaji: 'xīng qī yī', exAr: 'يوم الاثنين', exEn: 'Monday',
  },
  {
    char: '现', romaji: 'xiàn', arabic: 'الآن / حاضر (شيان)', en: 'Now / Present', groupId: 'zh-calendar',
    tipAr: 'جذر اليشم (王) على اليسار مع رفع خطه السفلي قليلاً، ثم 见 على اليمين.',
    exJp: '现在', exRomaji: 'xiàn zài', exAr: 'الآن', exEn: 'Now',
  },
  {
    char: '岁', romaji: 'suì', arabic: 'عام من العمر (سوي)', en: 'Years old', groupId: 'zh-calendar',
    tipAr: 'رمز الجبل (山) الصغير في الأعلى، وتحته رمز المساء (夕) متزناً.',
    exJp: '几岁', exRomaji: 'jǐ suì', exAr: 'كم عمرك؟', exEn: 'How old?',
  },
  {
    char: '号', romaji: 'hào', arabic: 'تاريخ / رقم (هاو)', en: 'Date / Number', groupId: 'zh-calendar',
    tipAr: 'مربع الفم (口) في الأعلى، وتحته خط أفقي عريض ثم منحنى بخطاف.',
    exJp: '几号', exRomaji: 'jǐ hào', exAr: 'أي تاريخ؟', exEn: 'What date?',
  },
  {
    char: '零', romaji: 'líng', arabic: 'صفر (لينغ)', en: 'Zero', groupId: 'zh-calendar',
    tipAr: 'جذر المطر (雨) العريض في الأعلى، وتحته رمز 令 المتماثل.',
    exJp: '零点', exRomaji: 'líng diǎn', exAr: 'منتصف الليل', exEn: 'Midnight',
  },
  {
    char: '些', romaji: 'xiē', arabic: 'بعض (شيه)', en: 'Some / A few', groupId: 'zh-calendar',
    tipAr: 'اكتبي 此 في الأعلى من اليسار لليمين، ثم الرقم اثنان (二) كقاعدة في الأسفل.',
    exJp: '这些', exRomaji: 'zhè xiē', exAr: 'هؤلاء / هذه', exEn: 'These',
  },
  {
    char: '多', romaji: 'duō', arabic: 'كثير (دووه)', en: 'Many / Much', groupId: 'zh-calendar',
    tipAr: 'رمزان متطابقان من 夕 أحدهما فوق الآخر بانحناءة انسيابية.',
    exJp: '多少', exRomaji: 'duō shao', exAr: 'كم / ما مقدار', exEn: 'How much / How many',
  },
  {
    char: '少', romaji: 'shǎo', arabic: 'قليل (شاو)', en: 'Few / Little', groupId: 'zh-calendar',
    tipAr: 'ابدئي بـ 小 في الأعلى (عمود قصير ونقطتان)، ثم خط مائل طويل يقطع للأسفل يساراً.',
    exJp: '很少', exRomaji: 'hěn shǎo', exAr: 'قليل جداً', exEn: 'Very few',
  },
  {
    char: '本', romaji: 'běn', arabic: 'أصل / أداة عدّ الكتب (بن)', en: 'Volume / Root', groupId: 'zh-calendar',
    tipAr: 'ارسمي شجرة (木) أولاً ثم أضيفي شرطة أفقية قصيرة عند جذرها في الأسفل.',
    exJp: '一本书', exRomaji: 'yī běn shū', exAr: 'كتاب واحد', exEn: 'One book',
  },

  // ============== 11. FAMILY, TITLES & PEOPLE (10) ==============
  {
    char: '爸', romaji: 'bà', arabic: 'أب / بابا (با)', en: 'Father / Dad', groupId: 'zh-family',
    tipAr: 'رمز الأب (父) في الأعلى، وتحته رمز 巴 بخطافه العريض في الأسفل.',
    exJp: '爸爸', exRomaji: 'bà ba', exAr: 'أبي', exEn: 'Dad / Father',
  },
  {
    char: '妈', romaji: 'mā', arabic: 'أم / ماما (ما)', en: 'Mother / Mom', groupId: 'zh-family',
    tipAr: 'جذر المرأة (女) على اليسار، وبجانبه رمز الحصان (马) على اليمين.',
    exJp: '妈妈', exRomaji: 'mā ma', exAr: 'أمي', exEn: 'Mom / Mother',
  },
  {
    char: '儿', romaji: 'ér', arabic: 'ابن / طفل (آر)', en: 'Son / Child', groupId: 'zh-family', variant: 'radical',
    tipAr: 'خطان بسيطان: مائل مقوّس لليسار ثم عمودي ينعطف يميناً بخطاف للأعلى.',
    exJp: '儿子', exRomaji: 'ér zi', exAr: 'ابن', exEn: 'Son',
  },
  {
    char: '姐', romaji: 'jiě', arabic: 'أخت كبرى / آنسة (جيه)', en: 'Older sister / Miss', groupId: 'zh-family',
    tipAr: 'جذر المرأة (女) على اليسار، وبجانبه رمز 且 بخطوطه الأفقية المتدرجة يميناً.',
    exJp: '小姐', exRomaji: 'xiǎo jie', exAr: 'آنسة', exEn: 'Miss',
  },
  {
    char: '先', romaji: 'xiān', arabic: 'أولاً / سابق (شيان)', en: 'First / Before', groupId: 'zh-family',
    tipAr: 'الجزء العلوي يشبه 生 قصيراً، وتحته قدما 儿 المفتوحتان في القاعدة.',
    exJp: '先生', exRomaji: 'xiān sheng', exAr: 'السيد', exEn: 'Mr. / Sir',
  },
  {
    char: '朋', romaji: 'péng', arabic: 'رفيق / صديق (بنغ)', en: 'Friend / Companion', groupId: 'zh-family',
    tipAr: 'قمران متجاوران (月 + 月): اكتبي الأيسر أولاً ثم الأيمن بنفس الارتفاع.',
    exJp: '朋友', exRomaji: 'péng you', exAr: 'صديق', exEn: 'Friend',
  },
  {
    char: '师', romaji: 'shī', arabic: 'أستاذ / معلّم (شِه)', en: 'Teacher / Master', groupId: 'zh-family',
    tipAr: 'عمودان يساراً (أحدهما مقوّس)، ثم أفقي علوي وتحته رمز القماش (巾) يميناً.',
    exJp: '老师', exRomaji: 'lǎo shī', exAr: 'معلّم', exEn: 'Teacher',
  },
  {
    char: '老', romaji: 'lǎo', arabic: 'كبير السن / خبير (لاو)', en: 'Old / Experienced', groupId: 'zh-family', variant: 'radical',
    tipAr: 'رمز التراب (土) يقطعه خط مائل طويل لليسار، وتحته رمز 匕 المنعطف.',
    exJp: '老师', exRomaji: 'lǎo shī', exAr: 'معلّم', exEn: 'Teacher',
  },
  {
    char: '同', romaji: 'tóng', arabic: 'مشترك / زميل (تونغ)', en: 'Same / Together', groupId: 'zh-family',
    tipAr: 'ارسمي الإطار الخارجي المفتوح من الأسفل أولاً، ثم أضيفي أفقياً وفماً (口) بالداخل.',
    exJp: '同学', exRomaji: 'tóng xué', exAr: 'زميل دراسة', exEn: 'Classmate',
  },
  {
    char: '医', romaji: 'yī', arabic: 'طب / طبيب (يي)', en: 'Medical / Doctor', groupId: 'zh-family',
    tipAr: 'السقف العلوي أولاً، ثم املئي الداخل برمز السهم (矢)، وأغلقي الجدار الأيسر والسفلي أخيراً.',
    exJp: '医生', exRomaji: 'yī shēng', exAr: 'طبيب', exEn: 'Doctor',
  },

  // ============== 12. COURTESY & CONVERSATION (10) ==============
  {
    char: '请', romaji: 'qǐng', arabic: 'من فضلك / يدعو (تشينغ)', en: 'Please / Invite', groupId: 'zh-courtesy',
    tipAr: 'جذر الكلام (讠) على اليسار، ثم رمز 青 (الأزرق) على اليمين من الأعلى للأسفل.',
    exJp: '请坐', exRomaji: 'qǐng zuò', exAr: 'تفضل بالجلوس', exEn: 'Please sit down',
  },
  {
    char: '谢', romaji: 'xiè', arabic: 'يشكر (شيه)', en: 'Thank', groupId: 'zh-courtesy',
    tipAr: 'ثلاثة أعمدة متناسقة: جذر الكلام (讠) يساراً، و身 في الوسط، و寸 يميناً.',
    exJp: '谢谢', exRomaji: 'xiè xie', exAr: 'شكراً', exEn: 'Thank you',
  },
  {
    char: '对', romaji: 'duì', arabic: 'صحيح / نحو (دوي)', en: 'Correct / Toward', groupId: 'zh-courtesy',
    tipAr: 'رمز 又 الصغير على اليسار، وبجانبه رمز 寸 بعموده وخطافه على اليمين.',
    exJp: '对不起', exRomaji: 'duì bu qǐ', exAr: 'آسف / عذراً', exEn: 'Sorry',
  },
  {
    char: '起', romaji: 'qǐ', arabic: 'ينهض / يبدأ (تشي)', en: 'Rise / Get up', groupId: 'zh-courtesy',
    tipAr: 'اكتبي رمز المشي (走) بذيله الطويل الممتد للأسفل، ثم ضعي 己 فوق الذيل.',
    exJp: '对不起', exRomaji: 'duì bu qǐ', exAr: 'آسف / عذراً', exEn: 'Sorry',
  },
  {
    char: '客', romaji: 'kè', arabic: 'ضيف (كِه)', en: 'Guest / Visitor', groupId: 'zh-courtesy',
    tipAr: 'سقف المنزل (宀) في الأعلى، وتحته رمز 各 (خطوط متقاطعة وفم 口).',
    exJp: '不客气', exRomaji: 'bù kè qi', exAr: 'عفواً / على الرحب', exEn: "You're welcome",
  },
  {
    char: '气', romaji: 'qì', arabic: 'هواء / طقس (تشي)', en: 'Air / Weather', groupId: 'zh-courtesy', variant: 'radical',
    tipAr: 'شرطة مائلة علوية، خطان أفقيان، ثم خط أفقي ينزل مقوّساً بخطاف صاعد.',
    exJp: '天气', exRomaji: 'tiān qì', exAr: 'الطقس', exEn: 'Weather',
  },
  {
    char: '喂', romaji: 'wèi', arabic: 'ألو (للهاتف) (ويه)', en: 'Hello (phone)', groupId: 'zh-courtesy',
    tipAr: 'مربع الفم (口) يساراً، ثم 畏 (حقل 田 في الأعلى وقاعدة متدرجة في الأسفل) يميناً.',
    exJp: '喂，你好', exRomaji: 'wèi, nǐ hǎo', exAr: 'ألو، مرحباً', exEn: 'Hello (on phone)',
  },
  {
    char: '再', romaji: 'zài', arabic: 'مجدداً / مرة أخرى (تزاي)', en: 'Again', groupId: 'zh-courtesy',
    tipAr: 'أفقي علوي، إطار 冂، عمود وسطي، خط أفقي داخل الإطار، وأخيراً خط عريض يقطع القاعدة.',
    exJp: '再见', exRomaji: 'zài jiàn', exAr: 'إلى اللقاء', exEn: 'Goodbye',
  },
  {
    char: '关', romaji: 'guān', arabic: 'يغلق / علاقة (غوان)', en: 'Close / Relation', groupId: 'zh-courtesy',
    tipAr: 'نقطتان متقابلتان في الأعلى، وتحتهما رمز 天 المتماثل تماماً.',
    exJp: '没关系', exRomaji: 'méi guān xi', exAr: 'لا بأس', exEn: 'It does not matter',
  },
  {
    char: '系', romaji: 'xì', arabic: 'يربط / علاقة (شي)', en: 'Tie / Relation', groupId: 'zh-courtesy',
    tipAr: 'شرطة مائلة علوية، لفتان متتاليتان كالحرير (幺)، وعمود بخطاف ونقطتان بالأسفل.',
    exJp: '没关系', exRomaji: 'méi guān xi', exAr: 'لا بأس', exEn: 'It does not matter',
  },

  // ============== 13. COMMUNICATION & LEARNING VERBS (10) ==============
  {
    char: '看', romaji: 'kàn', arabic: 'ينظر / يقرأ (كان)', en: 'Look / Watch / Read', groupId: 'zh-verbs1',
    tipAr: 'يد (手 مائلة) فوق العين (目) — كأنك تضعين يدك فوق عينيك للنظر بعيداً.',
    exJp: '看书', exRomaji: 'kàn shū', exAr: 'يقرأ كتاباً', exEn: 'Read a book',
  },
  {
    char: '见', romaji: 'jiàn', arabic: 'يرى / يقابل (جيان)', en: 'See / Meet', groupId: 'zh-verbs1', variant: 'radical',
    tipAr: 'إطار مفتوح من الأسفل، وتحته ساقا 儿 (مائل لليسار ومنعطف بخطاف لليمين).',
    exJp: '看见', exRomaji: 'kàn jiàn', exAr: 'يرى / يلمح', exEn: 'See / Catch sight of',
  },
  {
    char: '听', romaji: 'tīng', arabic: 'يستمع (تينغ)', en: 'Listen / Hear', groupId: 'zh-verbs1',
    tipAr: 'مربع الفم (口) على اليسار، وبجانبه رمز الفأس (斤) بأربعة خطوط واضحة.',
    exJp: '听音乐', exRomaji: 'tīng yīn yuè', exAr: 'يستمع للموسيقى', exEn: 'Listen to music',
  },
  {
    char: '说', romaji: 'shuō', arabic: 'يتحدث / يقول (شوه)', en: 'Speak / Say', groupId: 'zh-verbs1',
    tipAr: 'جذر الكلام (讠) على اليسار، ثم رمز 兑 (نقطتان وفم 口 وقدما 儿) يميناً.',
    exJp: '说话', exRomaji: 'shuō huà', exAr: 'يتكلم', exEn: 'Speak / Talk',
  },
  {
    char: '读', romaji: 'dú', arabic: 'يقرأ بصوت / يدرس (دو)', en: 'Read aloud / Study', groupId: 'zh-verbs1',
    tipAr: 'جذر الكلام (讠) على اليسار، وبجانبه رمز 卖 (البيع) على اليمين.',
    exJp: '读书', exRomaji: 'dú shū', exAr: 'يدرس / يقرأ', exEn: 'Study / Read books',
  },
  {
    char: '写', romaji: 'xiě', arabic: 'يكتب (شيه)', en: 'Write', groupId: 'zh-verbs1',
    tipAr: 'غطاء 冖 في الأعلى، تحته زاوية معقوفة، وأخيراً خط أفقي عريض في الوسط.',
    exJp: '写字', exRomaji: 'xiě zì', exAr: 'يكتب حروفاً', exEn: 'Write characters',
  },
  {
    char: '叫', romaji: 'jiào', arabic: 'يُدعى / ينادي (جياو)', en: 'Be called / Call', groupId: 'zh-verbs1',
    tipAr: 'مربع الفم (口) يساراً، ثم زاوية قائمة قصيرة يقطعها عمود طويل مستقيم يميناً.',
    exJp: '我叫', exRomaji: 'wǒ jiào', exAr: 'اسمي هو', exEn: 'My name is',
  },
  {
    char: '认', romaji: 'rèn', arabic: 'يتعرّف (رين)', en: 'Recognize / Know', groupId: 'zh-verbs1',
    tipAr: 'جذر الكلام (讠) على اليسار، وبجانبه رمز الإنسان (人) بكل بساطة.',
    exJp: '认识', exRomaji: 'rèn shi', exAr: 'يعرف شخصاً', exEn: 'Know / Recognize',
  },
  {
    char: '识', romaji: 'shí', arabic: 'يعرف / معرفة (شِه)', en: 'Know / Knowledge', groupId: 'zh-verbs1',
    tipAr: 'جذر الكلام (讠) على اليسار، ثم رمز 只 (فم 口 وتحته نقطتان متباعدتان) يميناً.',
    exJp: '认识你', exRomaji: 'rèn shi nǐ', exAr: 'سعدت بمعرفتك', exEn: 'Nice to meet you',
  },
  {
    char: '习', romaji: 'xí', arabic: 'يتدرّب / يمارس (شي)', en: 'Practice / Study', groupId: 'zh-verbs1',
    tipAr: 'ثلاثة خطوط فقط: سقف ينزل بخطاف، نقطة داخلية، وشرطة صاعدة نحو اليمين.',
    exJp: '学习', exRomaji: 'xué xí', exAr: 'يتعلّم / يدرس', exEn: 'Learn / Study',
  },

  // ============== 14. DAILY ACTION VERBS (10) ==============
  {
    char: '做', romaji: 'zuò', arabic: 'يفعل / يصنع (تزوه)', en: 'Do / Make', groupId: 'zh-verbs2',
    tipAr: 'ثلاثة أجزاء أفقياً: جذر الإنسان (亻) ثم 古 في الوسط ثم 攵 على اليمين.',
    exJp: '做饭', exRomaji: 'zuò fàn', exAr: 'يطبخ الطعام', exEn: 'Cook a meal',
  },
  {
    char: '作', romaji: 'zuò', arabic: 'يعمل / عمل (تزوه)', en: 'Work / Make', groupId: 'zh-verbs2',
    tipAr: 'جذر الإنسان (亻) على اليسار، ثم 乍 (مائل وأفقي وعمود وشرطتان) على اليمين.',
    exJp: '工作', exRomaji: 'gōng zuò', exAr: 'عمل / وظيفة', exEn: 'Work / Job',
  },
  {
    char: '工', romaji: 'gōng', arabic: 'عمل / صناعة (غونغ)', en: 'Work / Labor', groupId: 'zh-verbs2', variant: 'radical',
    tipAr: 'ثلاثة خطوط مستقيمة: أفقي علوي، عمود وسطي، وقاعدة أفقية أعرض.',
    exJp: '工作', exRomaji: 'gōng zuò', exAr: 'عمل / وظيفة', exEn: 'Work / Job',
  },
  {
    char: '坐', romaji: 'zuò', arabic: 'يجلس / يركب (تزوه)', en: 'Sit / Travel by', groupId: 'zh-verbs2',
    tipAr: 'شخصان صغيران (人 + 人) جالسان على رمز التراب (土) في الأسفل.',
    exJp: '坐车', exRomaji: 'zuò chē', exAr: 'يركب السيارة', exEn: 'Ride in a car',
  },
  {
    char: '住', romaji: 'zhù', arabic: 'يسكن / يقيم (جو)', en: 'Live / Reside', groupId: 'zh-verbs2',
    tipAr: 'جذر الإنسان (亻) يساراً، وبجانبه رمز السيد (主: نقطة فوق 王) يميناً.',
    exJp: '住在北京', exRomaji: 'zhù zài Běi jīng', exAr: 'يسكن في بكين', exEn: 'Live in Beijing',
  },
  {
    char: '回', romaji: 'huí', arabic: 'يعود / يرجع (هوي)', en: 'Return / Go back', groupId: 'zh-verbs2',
    tipAr: 'مربع داخل مربع: ارسمي الجدار الخارجي، ثم المربع الداخلي كاملاً، وأغلقي القاعدة أخيراً.',
    exJp: '回家', exRomaji: 'huí jiā', exAr: 'يعود للبيت', exEn: 'Go home',
  },
  {
    char: '出', romaji: 'chū', arabic: 'يخرج (تشو)', en: 'Go out / Exit', groupId: 'zh-verbs2',
    tipAr: 'قمتان مثل الجبل فوق بعضهما: ابدئي بالعمود الوسطي الطويل ثم الزاويتين.',
    exJp: '出租车', exRomaji: 'chū zū chē', exAr: 'سيارة أجرة', exEn: 'Taxi',
  },
  {
    char: '开', romaji: 'kāi', arabic: 'يفتح / يقود (كاي)', en: 'Open / Drive / Start', groupId: 'zh-verbs2',
    tipAr: 'خطان أفقيان متوازيان يقطعهما خط مائل يساراً وعمود مستقيم يميناً.',
    exJp: '开车', exRomaji: 'kāi chē', exAr: 'يقود السيارة', exEn: 'Drive a car',
  },
  {
    char: '打', romaji: 'dǎ', arabic: 'يتصل / يضرب (دا)', en: 'Call / Hit / Play', groupId: 'zh-verbs2',
    tipAr: 'جذر اليد (扌) على اليسار، وبجانبه رمز المسمار (丁) بخطين فقط يميناً.',
    exJp: '打电话', exRomaji: 'dǎ diàn huà', exAr: 'يتصل هاتفياً', exEn: 'Make a phone call',
  },
  {
    char: '买', romaji: 'mǎi', arabic: 'يشتري (ماي)', en: 'Buy', groupId: 'zh-verbs2',
    tipAr: 'زاوية علوية، نقطتان، خط أفقي، ثم قدما 人 (مائل ونقطة طويلة) في الأسفل.',
    exJp: '买东西', exRomaji: 'mǎi dōng xi', exAr: 'يتسوق', exEn: 'Go shopping',
  },

  // ============== 15. MODALS & FEELINGS (10) ==============
  {
    char: '能', romaji: 'néng', arabic: 'يستطيع (نينغ)', en: 'Can / Be able to', groupId: 'zh-modals',
    tipAr: 'يساراً 厶 فوق القمر (月)، ويميناً رمزان صغيران من 匕 فوق بعضهما.',
    exJp: '不能', exRomaji: 'bù néng', exAr: 'لا يستطيع', exEn: 'Cannot',
  },
  {
    char: '会', romaji: 'huì', arabic: 'يعرف كيف / سوف (هوي)', en: 'Can / Know how to', groupId: 'zh-modals',
    tipAr: 'سقف 人 عريض في الأعلى، وتحته رمز السحاب (云) بثلاثة خطوط.',
    exJp: '会说', exRomaji: 'huì shuō', exAr: 'يجيد التحدث', exEn: 'Can speak',
  },
  {
    char: '想', romaji: 'xiǎng', arabic: 'يريد / يفكّر / يشتاق (شيانغ)', en: 'Want / Think / Miss', groupId: 'zh-modals',
    tipAr: 'شجرة (木) وعين (目) في الأعلى، وتحتهما رمز القلب (心) في القاعدة.',
    exJp: '想你', exRomaji: 'xiǎng nǐ', exAr: 'أشتاق إليك', exEn: 'Miss you',
  },
  {
    char: '喜', romaji: 'xǐ', arabic: 'يحب / فرح (شي)', en: 'Like / Happy', groupId: 'zh-modals',
    tipAr: 'متماثل تماماً من الأعلى للأسفل: 士 ثم 口 ثم نقطتان وخط طويل وفم 口 بالأسفل.',
    exJp: '喜欢', exRomaji: 'xǐ huan', exAr: 'يحب / يُعجب بـ', exEn: 'Like',
  },
  {
    char: '欢', romaji: 'huān', arabic: 'سعيد / مرح (هوان)', en: 'Joyful / Welcome', groupId: 'zh-modals',
    tipAr: 'رمز 又 الصغير على اليسار، وبجانبه رمز 欠 المفتوح على اليمين.',
    exJp: '喜欢', exRomaji: 'xǐ huan', exAr: 'يحب / يُعجب بـ', exEn: 'Like',
  },
  {
    char: '高', romaji: 'gāo', arabic: 'عالٍ / مرتفع (غاو)', en: 'Tall / High', groupId: 'zh-modals', variant: 'radical',
    tipAr: 'نقطة وسقف وفم صغير (口) في الأعلى، ثم بوابة (冂) وبداخلها فم آخر بالأسفل.',
    exJp: '高兴', exRomaji: 'gāo xìng', exAr: 'سعيد / مسرور', exEn: 'Happy / Glad',
  },
  {
    char: '兴', romaji: 'xìng', arabic: 'ابتهاج / حماس (شينغ)', en: 'Excited / Prosper', groupId: 'zh-modals',
    tipAr: 'ثلاث نقاط متتابعة في الأعلى، ثم خط أفقي عريض، وأخيراً ساقان متقابلتان في الأسفل.',
    exJp: '很高兴', exRomaji: 'hěn gāo xìng', exAr: 'سعيد جداً', exEn: 'Very happy',
  },
  {
    char: '怎', romaji: 'zěn', arabic: 'كيف (تزين)', en: 'How', groupId: 'zh-modals',
    tipAr: 'رمز 乍 في الأعلى، وتحته رمز القلب (心) بأربعة خطوط متزنة.',
    exJp: '怎么样', exRomaji: 'zěn me yàng', exAr: 'كيف حاله / ما رأيك؟', exEn: 'How is it?',
  },
  {
    char: '样', romaji: 'yàng', arabic: 'شكل / نوع (يانغ)', en: 'Appearance / Kind', groupId: 'zh-modals',
    tipAr: 'جذر الخشب (木) على اليسار، وبجانبه رمز الخروف (羊) على اليمين.',
    exJp: '怎么样', exRomaji: 'zěn me yàng', exAr: 'كيف حاله / ما رأيك؟', exEn: 'How is it?',
  },
  {
    char: '睡', romaji: 'shuì', arabic: 'ينام (شوي)', en: 'Sleep', groupId: 'zh-modals',
    tipAr: 'جذر العين (目) على اليسار، وبجانبه رمز 垂 بخطوطه الأفقية المتدرجة يميناً.',
    exJp: '睡觉', exRomaji: 'shuì jiào', exAr: 'ينام', exEn: 'Sleep / Go to bed',
  },

  // ============== 16. FOOD & DRINK (10) ==============
  {
    char: '吃', romaji: 'chī', arabic: 'يأكل (تشِه)', en: 'Eat', groupId: 'zh-food',
    tipAr: 'مربع الفم (口) على اليسار، وبجانبه رمز 乞 (شرطة، أفقي، وانعطاف بخطاف).',
    exJp: '吃饭', exRomaji: 'chī fàn', exAr: 'يتناول وجبة', exEn: 'Eat a meal',
  },
  {
    char: '喝', romaji: 'hē', arabic: 'يشرب (هِه)', en: 'Drink', groupId: 'zh-food',
    tipAr: 'مربع الفم (口) يساراً، ثم 曷 (الشمس 日 في الأعلى وتحتها 匃) على اليمين.',
    exJp: '喝茶', exRomaji: 'hē chá', exAr: 'يشرب الشاي', exEn: 'Drink tea',
  },
  {
    char: '茶', romaji: 'chá', arabic: 'شاي (تشا)', en: 'Tea', groupId: 'zh-food',
    tipAr: 'جذر العشب (艹) في الأعلى، وتحته سقف 人 ثم رمز شبيه بالشجرة (朩) بالأسفل.',
    exJp: '喝茶', exRomaji: 'hē chá', exAr: 'يشرب الشاي', exEn: 'Drink tea',
  },
  {
    char: '菜', romaji: 'cài', arabic: 'طبق طعام / خضار (تساي)', en: 'Dish / Vegetable', groupId: 'zh-food',
    tipAr: 'جذر العشب (艹) في الأعلى، وتحته 采 (مخالب 爫 فوق شجرة 木).',
    exJp: '中国菜', exRomaji: 'Zhōng guó cài', exAr: 'طعام صيني', exEn: 'Chinese food',
  },
  {
    char: '米', romaji: 'mǐ', arabic: 'أرز (مي)', en: 'Rice', groupId: 'zh-food', variant: 'radical',
    tipAr: 'نقطتان علويتان، خط أفقي، عمود وسطي، ثم فرعان مائلان مثل الشجرة (木).',
    exJp: '米饭', exRomaji: 'mǐ fàn', exAr: 'أرز مطبوخ', exEn: 'Cooked rice',
  },
  {
    char: '饭', romaji: 'fàn', arabic: 'وجبة / أرز مطبوخ (فان)', en: 'Meal / Cooked rice', groupId: 'zh-food',
    tipAr: 'جذر الطعام (饣) على اليسار، وبجانبه رمز 反 على اليمين.',
    exJp: '饭馆', exRomaji: 'fàn guǎn', exAr: 'مطعم', exEn: 'Restaurant',
  },
  {
    char: '苹', romaji: 'píng', arabic: 'تفاح (بينغ)', en: 'Apple (part of 苹果)', groupId: 'zh-food',
    tipAr: 'جذر العشب (艹) في الأعلى، وتحته رمز 平 (المستوي) المتماثل.',
    exJp: '苹果', exRomaji: 'píng guǒ', exAr: 'تفاحة', exEn: 'Apple',
  },
  {
    char: '果', romaji: 'guǒ', arabic: 'فاكهة / ثمرة (غووه)', en: 'Fruit / Result', groupId: 'zh-food',
    tipAr: 'شمس (日) مستندة فوق شجرة (木)، ويمتد العمود الوسطي من الأعلى حتى الأسفل.',
    exJp: '水果', exRomaji: 'shuǐ guǒ', exAr: 'فاكهة', exEn: 'Fruit',
  },
  {
    char: '杯', romaji: 'bēi', arabic: 'كوب / فنجان (بيه)', en: 'Cup / Glass', groupId: 'zh-food',
    tipAr: 'جذر الخشب (木) على اليسار، وبجانبه رمز النفي (不) على اليمين.',
    exJp: '杯子', exRomaji: 'bēi zi', exAr: 'كوب', exEn: 'Cup / Glass',
  },
  {
    char: '馆', romaji: 'guǎn', arabic: 'مطعم / قاعة (غوان)', en: 'Restaurant / Hall', groupId: 'zh-food',
    tipAr: 'جذر الطعام (饣) يساراً، وبجانبه رمز 官 (سقف 宀 وتحته غرفتان).',
    exJp: '饭馆', exRomaji: 'fàn guǎn', exAr: 'مطعم', exEn: 'Restaurant',
  },

  // ============== 17. PLACES & INSTITUTIONS (10) ==============
  {
    char: '国', romaji: 'guó', arabic: 'دولة / بلد (غووه)', en: 'Country / Nation', groupId: 'zh-places',
    tipAr: 'الإطار الخارجي أولاً، ثم رمز اليشم (玉) في المنتصف، وأغلقي القاعدة في النهاية.',
    exJp: '中国', exRomaji: 'Zhōng guó', exAr: 'الصين', exEn: 'China',
  },
  {
    char: '北', romaji: 'běi', arabic: 'شمال (بيه)', en: 'North', groupId: 'zh-places',
    tipAr: 'عمود أيسر مع خطين أفقيين، وبجانبه رمز 匕 المنعطف لليمين.',
    exJp: '北京', exRomaji: 'Běi jīng', exAr: 'بكين', exEn: 'Beijing',
  },
  {
    char: '京', romaji: 'jīng', arabic: 'عاصمة (جينغ)', en: 'Capital city', groupId: 'zh-places',
    tipAr: 'نقطة وسقف عريض، تحته فم (口) في الوسط، ورمز صغير (小) في القاعدة.',
    exJp: '北京', exRomaji: 'Běi jīng', exAr: 'بكين', exEn: 'Beijing',
  },
  {
    char: '校', romaji: 'xiào', arabic: 'مدرسة (شياو)', en: 'School', groupId: 'zh-places',
    tipAr: 'جذر الخشب (木) على اليسار، وبجانبه رمز 交 على اليمين.',
    exJp: '学校', exRomaji: 'xué xiào', exAr: 'مدرسة', exEn: 'School',
  },
  {
    char: '院', romaji: 'yuàn', arabic: 'مؤسسة / فناء (يوان)', en: 'Institution / Courtyard', groupId: 'zh-places',
    tipAr: 'أذن اليسار (阝)، وبجانبها رمز الاكتمال (完: سقف 宀 فوق 元).',
    exJp: '医院', exRomaji: 'yī yuàn', exAr: 'مستشفى', exEn: 'Hospital',
  },
  {
    char: '商', romaji: 'shāng', arabic: 'تجارة / متجر (شانغ)', en: 'Commerce / Trade', groupId: 'zh-places',
    tipAr: 'نقطة وسقف ونقطتان في الأعلى، ثم إطار مفتوح (冂) بداخله 八 وفم (口).',
    exJp: '商店', exRomaji: 'shāng diàn', exAr: 'متجر', exEn: 'Shop / Store',
  },
  {
    char: '店', romaji: 'diàn', arabic: 'محل / فندق (ديان)', en: 'Shop / Store', groupId: 'zh-places',
    tipAr: 'سقف المأوى (广) في الأعلى واليسار، وتحته رمز 占 (عمود وشرطة وفم 口).',
    exJp: '饭店', exRomaji: 'fàn diàn', exAr: 'مطعم / فندق', exEn: 'Restaurant / Hotel',
  },
  {
    char: '站', romaji: 'zhàn', arabic: 'محطة / يقف (جان)', en: 'Station / Stand', groupId: 'zh-places',
    tipAr: 'رمز الوقوف (立) على اليسار، وبجانبه رمز 占 على اليمين.',
    exJp: '火车站', exRomaji: 'huǒ chē zhàn', exAr: 'محطة قطار', exEn: 'Train station',
  },
  {
    char: '里', romaji: 'lǐ', arabic: 'داخل (لي)', en: 'Inside / In', groupId: 'zh-places', variant: 'radical',
    tipAr: 'مربع الحقل (日) في الأعلى، وخطان أفقيان أسفله، مع عمود وسطي يربطهما معاً.',
    exJp: '家里', exRomaji: 'jiā lǐ', exAr: 'داخل البيت', exEn: 'Inside home',
  },
  {
    char: '面', romaji: 'miàn', arabic: 'وجه / جانب (ميان)', en: 'Side / Face / Surface', groupId: 'zh-places', variant: 'radical',
    tipAr: 'سقف أفقي وشرطة قصيرة، ثم إطار عريض مقسّم إلى ثلاثة أجزاء متزنة.',
    exJp: '前面', exRomaji: 'qián miàn', exAr: 'الأمام', exEn: 'In front',
  },

  // ============== 18. POSITIONS, WEATHER & PETS (10) ==============
  {
    char: '前', romaji: 'qián', arabic: 'أمام / قبل (تشيان)', en: 'Front / Before', groupId: 'zh-position',
    tipAr: 'نقطتان فوق سقف أفقي، وتحته قمر (月) على اليسار وسكين (刂) على اليمين.',
    exJp: '前面', exRomaji: 'qián miàn', exAr: 'الأمام', exEn: 'In front',
  },
  {
    char: '后', romaji: 'hòu', arabic: 'خلف / بعد (هوه)', en: 'Back / Behind / After', groupId: 'zh-position',
    tipAr: 'شرطة علوية مائلة، منحنى يسار، خط أفقي، ثم مربع الفم (口) في الأسفل يميناً.',
    exJp: '后面', exRomaji: 'hòu miàn', exAr: 'الخلف', exEn: 'Behind',
  },
  {
    char: '东', romaji: 'dōng', arabic: 'شرق (دونغ)', en: 'East', groupId: 'zh-position',
    tipAr: 'أفقي علوي، زاوية مائلة للوسط، عمود وسطي بخطاف، ونقطتان متقابلتان في الأسفل.',
    exJp: '东西', exRomaji: 'dōng xi', exAr: 'شيء / أغراض', exEn: 'Thing / Stuff',
  },
  {
    char: '西', romaji: 'xī', arabic: 'غرب (شي)', en: 'West', groupId: 'zh-position', variant: 'radical',
    tipAr: 'سقف أفقي علوي، تحته إطار مربع وبداخله خط مائل وزاوية قصيرة ثم إغلاق القاعدة.',
    exJp: '东西', exRomaji: 'dōng xi', exAr: 'شيء / أغراض', exEn: 'Thing / Stuff',
  },
  {
    char: '冷', romaji: 'lěng', arabic: 'بارد (لينغ)', en: 'Cold', groupId: 'zh-position',
    tipAr: 'نقطتا الجليد (冫) على اليسار، وبجانبهما رمز 令 على اليمين.',
    exJp: '很冷', exRomaji: 'hěn lěng', exAr: 'بارد جداً', exEn: 'Very cold',
  },
  {
    char: '热', romaji: 'rè', arabic: 'حار / ساخن (رِه)', en: 'Hot', groupId: 'zh-position',
    tipAr: 'اكتبي الجزء العلوي (执) من اليسار لليمين، ثم أربع نقاط النار (灬) في القاعدة.',
    exJp: '很热', exRomaji: 'hěn rè', exAr: 'حار جداً', exEn: 'Very hot',
  },
  {
    char: '雨', romaji: 'yǔ', arabic: 'مطر (يو)', en: 'Rain', groupId: 'zh-position', variant: 'radical',
    tipAr: 'سقف السحاب، جدار وإطار، عمود وسطي، ثم أربع قطرات مطر متوازنة بالداخل.',
    exJp: '下雨', exRomaji: 'xià yǔ', exAr: 'تمطر', exEn: 'Rain',
  },
  {
    char: '狗', romaji: 'gǒu', arabic: 'كلب (غوه)', en: 'Dog', groupId: 'zh-position',
    tipAr: 'جذر الحيوان (犭) يساراً، وبجانبه رمز 句 (قوس وبداخله فم 口) يميناً.',
    exJp: '小狗', exRomaji: 'xiǎo gǒu', exAr: 'جرو / كلب صغير', exEn: 'Puppy / Small dog',
  },
  {
    char: '猫', romaji: 'māo', arabic: 'قطة (ماو)', en: 'Cat', groupId: 'zh-position',
    tipAr: 'جذر الحيوان (犭) يساراً، ثم رمز 苗 (عشب 艹 فوق حقل 田) على اليمين.',
    exJp: '小猫', exRomaji: 'xiǎo māo', exAr: 'قطة صغيرة', exEn: 'Kitten / Small cat',
  },
  {
    char: '觉', romaji: 'jiào', arabic: 'نوم / يشعر (جياو)', en: 'Sleep / Feel', groupId: 'zh-position',
    tipAr: 'ثلاث نقاط فوق غطاء 冖 (مثل أعلى 学)، وتحتها رمز الرؤية (见) بالأسفل.',
    exJp: '睡觉', exRomaji: 'shuì jiào', exAr: 'ينام', exEn: 'Sleep / Go to bed',
  },

  // ============== 19. TECH, HOME & CLOTHES (10) ==============
  {
    char: '电', romaji: 'diàn', arabic: 'كهرباء (ديان)', en: 'Electricity', groupId: 'zh-tech',
    tipAr: 'مربع 日 أولاً، ثم عمود وسطي ينزل من الأعلى وينعطف يميناً بخطاف صاعد.',
    exJp: '电脑', exRomaji: 'diàn nǎo', exAr: 'حاسوب', exEn: 'Computer',
  },
  {
    char: '脑', romaji: 'nǎo', arabic: 'دماغ / عقل (ناو)', en: 'Brain', groupId: 'zh-tech',
    tipAr: 'رمز الجسد (月) على اليسار، ثم نقطة وسقف وتقاطع داخل إطار مفتوح يميناً.',
    exJp: '电脑', exRomaji: 'diàn nǎo', exAr: 'حاسوب', exEn: 'Computer',
  },
  {
    char: '视', romaji: 'shì', arabic: 'رؤية / تلفاز (شِه)', en: 'Vision / TV', groupId: 'zh-tech',
    tipAr: 'جذر 礻 على اليسار، وبجانبه رمز الرؤية (见) على اليمين.',
    exJp: '电视', exRomaji: 'diàn shì', exAr: 'تلفاز', exEn: 'Television',
  },
  {
    char: '影', romaji: 'yǐng', arabic: 'ظل / فيلم (يينغ)', en: 'Shadow / Movie', groupId: 'zh-tech',
    tipAr: 'رمز المنظر (景: شمس فوق 京) يساراً، وثلاث شرطات مائلة (彡) على اليمين.',
    exJp: '电影', exRomaji: 'diàn yǐng', exAr: 'فيلم سينمائي', exEn: 'Movie / Film',
  },
  {
    char: '话', romaji: 'huà', arabic: 'كلام / حديث (هوا)', en: 'Speech / Words', groupId: 'zh-tech',
    tipAr: 'جذر الكلام (讠) يساراً، وبجانبه رمز اللسان (舌: ألف 千 فوق فم 口) يميناً.',
    exJp: '电话', exRomaji: 'diàn huà', exAr: 'هاتف', exEn: 'Telephone',
  },
  {
    char: '桌', romaji: 'zhuō', arabic: 'طاولة (جووه)', en: 'Table / Desk', groupId: 'zh-tech',
    tipAr: 'عمود وشرطة في الأعلى، شمس (日) في الوسط، وشجرة (木) كقاعدة في الأسفل.',
    exJp: '桌子', exRomaji: 'zhuō zi', exAr: 'طاولة', exEn: 'Table / Desk',
  },
  {
    char: '椅', romaji: 'yǐ', arabic: 'كرسي (يي)', en: 'Chair', groupId: 'zh-tech',
    tipAr: 'جذر الخشب (木) على اليسار، وبجانبه رمز 奇 (كبير 大 فوق 可) على اليمين.',
    exJp: '椅子', exRomaji: 'yǐ zi', exAr: 'كرسي', exEn: 'Chair',
  },
  {
    char: '衣', romaji: 'yī', arabic: 'ملابس / ثوب (يي)', en: 'Clothes', groupId: 'zh-tech', variant: 'radical',
    tipAr: 'نقطة وسقف علوي، ثم خطوط متدرجة لليسار واليمين كطيّات الثوب.',
    exJp: '衣服', exRomaji: 'yī fu', exAr: 'ملابس', exEn: 'Clothes',
  },
  {
    char: '服', romaji: 'fú', arabic: 'لباس / خدمة (فو)', en: 'Clothing / Serve', groupId: 'zh-tech',
    tipAr: 'رمز القمر (月) النحيف يساراً، وبجانبه 卩 فوق 又 على اليمين.',
    exJp: '衣服', exRomaji: 'yī fu', exAr: 'ملابس', exEn: 'Clothes',
  },
  {
    char: '字', romaji: 'zì', arabic: 'حرف / رمز (تزِه)', en: 'Character / Word', groupId: 'zh-tech',
    tipAr: 'سقف المنزل (宀) في الأعلى، وتحته رمز الطفل (子) في المنتصف.',
    exJp: '汉字', exRomaji: 'hàn zì', exAr: 'حروف صينية', exEn: 'Chinese characters',
  },

  // ============== 20. TRAVEL, LANGUAGE & MONEY (10) ==============
  {
    char: '飞', romaji: 'fēi', arabic: 'يطير (فيه)', en: 'Fly', groupId: 'zh-travel', variant: 'radical',
    tipAr: 'ثلاثة خطوط رشيقة: قوس عريض ينزل بخطاف صاعد، ثم نقطتان صغيرتان على الجانب.',
    exJp: '飞机', exRomaji: 'fēi jī', exAr: 'طائرة', exEn: 'Airplane',
  },
  {
    char: '机', romaji: 'jī', arabic: 'آلة / جهاز (جي)', en: 'Machine / Plane', groupId: 'zh-travel',
    tipAr: 'جذر الخشب (木) على اليسار، وبجانبه رمز 几 البسيط على اليمين.',
    exJp: '飞机', exRomaji: 'fēi jī', exAr: 'طائرة', exEn: 'Airplane',
  },
  {
    char: '租', romaji: 'zū', arabic: 'يستأجر (تزو)', en: 'Rent', groupId: 'zh-travel',
    tipAr: 'جذر الحبوب (禾) على اليسار، وبجانبه رمز 且 المتوازن على اليمين.',
    exJp: '出租车', exRomaji: 'chū zū chē', exAr: 'سيارة أجرة', exEn: 'Taxi',
  },
  {
    char: '钱', romaji: 'qián', arabic: 'مال / نقود (تشيان)', en: 'Money', groupId: 'zh-travel',
    tipAr: 'جذر المعدن (钅) يساراً، وبجانبه 戋 بخطيه الأفقيين ومائله القوي ونقطته يميناً.',
    exJp: '多少钱', exRomaji: 'duō shao qián', exAr: 'بكم السعر؟', exEn: 'How much money?',
  },
  {
    char: '块', romaji: 'kuài', arabic: 'يوان / قطعة (كواي)', en: 'Yuan / Piece', groupId: 'zh-travel',
    tipAr: 'جذر التراب (土) يساراً، وبجانبه رمز 夬 المتسع على اليمين.',
    exJp: '十块钱', exRomaji: 'shí kuài qián', exAr: 'عشرة يوانات', exEn: 'Ten yuan',
  },
  {
    char: '汉', romaji: 'hàn', arabic: 'صيني / هان (هان)', en: 'Chinese (Han)', groupId: 'zh-travel',
    tipAr: 'ثلاث نقاط الماء (氵) على اليسار، وبجانبها رمز 又 المتقاطع على اليمين.',
    exJp: '汉语', exRomaji: 'hàn yǔ', exAr: 'اللغة الصينية', exEn: 'Chinese language',
  },
  {
    char: '语', romaji: 'yǔ', arabic: 'لغة (يو)', en: 'Language', groupId: 'zh-travel',
    tipAr: 'جذر الكلام (讠) يساراً، وبجانبه الرقم خمسة (五) فوق فم (口) على اليمين.',
    exJp: '汉语', exRomaji: 'hàn yǔ', exAr: 'اللغة الصينية', exEn: 'Chinese language',
  },
  {
    char: '漂', romaji: 'piào', arabic: 'جميل / أنيق (بياو)', en: 'Pretty / Beautiful', groupId: 'zh-travel',
    tipAr: 'ثلاث نقاط الماء (氵) يساراً، وبجانبها رمز التذكرة (票: 西 فوق 示).',
    exJp: '漂亮', exRomaji: 'piào liang', exAr: 'جميل / وسيم', exEn: 'Pretty / Beautiful',
  },
  {
    char: '亮', romaji: 'liàng', arabic: 'مشرق / لامع (ليانغ)', en: 'Bright / Pretty', groupId: 'zh-travel',
    tipAr: 'نقطة وسقف وفم (口) فوق غطاء 冖، وتحتها قدما 几 المفتوحتان في القاعدة.',
    exJp: '漂亮', exRomaji: 'piào liang', exAr: 'جميل / وسيم', exEn: 'Pretty / Beautiful',
  },
  {
    char: '名', romaji: 'míng', arabic: 'اسم (مينغ)', en: 'Name', groupId: 'zh-travel',
    tipAr: 'رمز المساء (夕) في الأعلى، وتحته مربع الفم (口) — تنادي شخصاً باسمه في المساء.',
    exJp: '名字', exRomaji: 'míng zi', exAr: 'الاسم', exEn: 'Name',
  },
];

export const CHINESE_HSK1_EXTRA_CHARS: KanaChar[] = SPECS.map((s) => ({
  char: s.char,
  romaji: s.romaji,
  arabic: s.arabic,
  script: 'hanzi',
  groupId: s.groupId,
  variant: s.variant ?? 'hsk1',
  tipAr: s.tipAr,
  example: { jp: s.exJp, romaji: s.exRomaji, ar: s.exAr },
  strokes: FALLBACK_STROKE,
}));

export const CHINESE_HSK1_EXTRA_EN_MEANINGS: Record<string, string> = Object.fromEntries(
  SPECS.map((s) => [s.char, s.en])
);

export const CHINESE_HSK1_EXTRA_EXAMPLE_EN: Record<string, string> = Object.fromEntries(
  SPECS.map((s) => [s.exAr, s.exEn])
);
