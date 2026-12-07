import type { KanaGroup, KanaScript } from './kanaData';

export interface SimilarKanaItem {
  char: string;
  markerAr: string;
}

export interface SimilarKanaGroup {
  id: string;
  script: KanaScript;
  order: number;
  titleAr: string;
  subtitleAr: string;
  diffTipAr: string;
  items: SimilarKanaItem[];
}

export const SIMILAR_KANA_GROUPS: SimilarKanaGroup[] = [
  // ============== HIRAGANA SIMILAR SHAPES ==============
  {
    id: 'sim-h-e-n',
    script: 'hiragana',
    order: 1,
    titleAr: 'انحناء سفلي متشابه',
    subtitleAr: 'نفس التموج السفلي تقريباً لكن القمة تختلف تماماً',
    diffTipAr:
      'انظري لأعلى الحرف: إذا وُجدت شرطة صغيرة منفصلة في القمة وخط أفقي علوي فهو え (إيه)، أما الخط الواحد المتصل دون شرطة فهو ん (ن).',
    items: [
      { char: 'え', markerAr: 'شرطة علوية منفصلة + زاوية أفقية' },
      { char: 'ん', markerAr: 'خط واحد متصل بلا شرطة في الأعلى' },
    ],
  },
  {
    id: 'sim-h-wa-re-ne',
    script: 'hiragana',
    order: 2,
    titleAr: 'عمود متعرّج ونهايات مختلفة',
    subtitleAr: 'ثلاثة حروف تبدأ بنفس العمود والفرق كله في النهاية اليمنى',
    diffTipAr:
      'ركّزي على الطرف الأيمن السفلي فقط: قوس دائري ناعم = わ (وا)، ذيل مفتوح يرتفع للخارج = れ (ريه)، وعقدة دائرية صغيرة مغلقة = ね (نيه).',
    items: [
      { char: 'わ', markerAr: 'نهاية مقوّسة واسعة للداخل' },
      { char: 'れ', markerAr: 'ذيل مفتوح ينحني للخارج' },
      { char: 'ね', markerAr: 'عقدة دائرية صغيرة في الأسفل' },
    ],
  },
  {
    id: 'sim-h-nu-me',
    script: 'hiragana',
    order: 3,
    titleAr: 'تقاطع ناعم بعقدة أو بدونها',
    subtitleAr: 'حرفان متطابقان في البداية وتفصل بينهما عقدة صغيرة',
    diffTipAr:
      'كلاهما يبدأ بخطين متقاطعين، لكن ぬ (نو) يُختتم بعقدة صغيرة في الأسفل يميناً، بينما め (ميه) ينتهي بقوس مفتوح دون عقدة.',
    items: [
      { char: 'ぬ', markerAr: 'ينتهي بعقدة دائرية صغيرة' },
      { char: 'め', markerAr: 'قوس مفتوح دون أي عقدة' },
    ],
  },
  {
    id: 'sim-h-ru-ro',
    script: 'hiragana',
    order: 4,
    titleAr: 'حلقة سفلية أم قوس مفتوح',
    subtitleAr: 'شكل متطابق يشبه الرقم 3 مع فرق وحيد في النهاية',
    diffTipAr:
      'وجود الحلقة الدائرية الصغيرة في نهاية الحرف يعني る (رو)، وإذا بقي القوس مفتوحاً دون حلقة فهو ろ (روه).',
    items: [
      { char: 'る', markerAr: 'ينتهي بحلقة مغلقة صغيرة' },
      { char: 'ろ', markerAr: 'نهاية مفتوحة بدون حلقة' },
    ],
  },
  {
    id: 'sim-h-a-o',
    script: 'hiragana',
    order: 5,
    titleAr: 'حلقة عريضة مع نقطة أو بدونها',
    subtitleAr: 'كلاهما يبدأ بتقاطع ويلتف في حلقة دائرية كبيرة',
    diffTipAr:
      'ابحثي عن الشرطة الصغيرة المنفصلة في الزاوية العليا اليمنى: إن وُجدت فهو お (أوه)، وإذا غابت مع تقاطع أوسع في الوسط فهو あ (آ).',
    items: [
      { char: 'あ', markerAr: 'دون شرطة جانبية منفصلة' },
      { char: 'お', markerAr: 'شرطة صغيرة منفصلة أعلى اليمين' },
    ],
  },
  {
    id: 'sim-h-ha-ho-ma',
    script: 'hiragana',
    order: 6,
    titleAr: 'خطوط أفقية وعقدة سفلية',
    subtitleAr: 'التمييز بعدد الخطوط الأفقية ووجود العمود الأيسر',
    diffTipAr:
      'は (ها) له عمود أيسر وخط أفقي واحد، ほ (هو) له عمود أيسر وخطان أفقيان لا يبرز فوقهما العمود الأيمن، أما ま (ما) فبلا عمود أيسر وعموده يبرز للأعلى.',
    items: [
      { char: 'は', markerAr: 'عمود أيسر + خط أفقي واحد' },
      { char: 'ほ', markerAr: 'عمود أيسر + خطان أفقيان' },
      { char: 'ま', markerAr: 'بلا عمود أيسر + خطان أفقيان' },
    ],
  },
  {
    id: 'sim-h-sa-ki-chi',
    script: 'hiragana',
    order: 7,
    titleAr: 'خطوط أفقية واتجاه القوس',
    subtitleAr: 'حروف تتشابه في الأعلى وتختلف في عدد الخطوط واتجاه القوس',
    diffTipAr:
      'خطان أفقيان = き (كي)، خط أفقي واحد مع قوس مفتوح لليسار = さ (سا)، وخط أفقي واحد مع قوس بارز لليمين يشبه 5 = ち (تشي).',
    items: [
      { char: 'さ', markerAr: 'خط أفقي واحد + قوس لليسار' },
      { char: 'き', markerAr: 'خطان أفقيان متوازيان' },
      { char: 'ち', markerAr: 'خط واحد + قوس بارز لليمين' },
    ],
  },
  {
    id: 'sim-h-i-ri-ko',
    script: 'hiragana',
    order: 8,
    titleAr: 'خطان قصيران بوضعيات مختلفة',
    subtitleAr: 'حروف مكوّنة من خطين فقط يختلف طولهما واتجاههما',
    diffTipAr:
      'في い (إي) الخط الأيسر هو الأطول، وفي り (ري) الخط الأيمن هو الأطول وينحني للأسفل، أما こ (كو) فخطاه أفقيان.',
    items: [
      { char: 'い', markerAr: 'عموديان: الأيسر أطول' },
      { char: 'り', markerAr: 'عموديان: الأيمن أطول' },
      { char: 'こ', markerAr: 'خطان أفقيان متقابلان' },
    ],
  },

  // ============== KATAKANA SIMILAR SHAPES ==============
  {
    id: 'sim-k-shi-tsu',
    script: 'katakana',
    order: 9,
    titleAr: 'شرطتان وخط مائل — أشهر تشابه',
    subtitleAr: 'اتجاه الخط الثالث وترتيب الشرطتين يصنعان الفرق الكامل',
    diffTipAr:
      'في シ (شي) تصطف الشرطتان عمودياً والخط الثالث يصعد من الأسفل للأعلى، أما في ツ (تسو) فتصطف الشرطتان أفقياً والخط الثالث ينزل من الأعلى للأسفل.',
    items: [
      { char: 'シ', markerAr: 'شرطتان عموديتان + خط صاعد للأعلى' },
      { char: 'ツ', markerAr: 'شرطتان أفقيتان + خط نازل للأسفل' },
    ],
  },
  {
    id: 'sim-k-so-n',
    script: 'katakana',
    order: 10,
    titleAr: 'شرطة واحدة وخط مائل معاكس',
    subtitleAr: 'نفس قاعدة シ و ツ لكن بشرطة واحدة فقط',
    diffTipAr:
      'في ソ (سو) الشرطة شبه عمودية والخط الثاني ينزل من الأعلى للأسفل، بينما في ン (ن) الشرطة شبه أفقية والخط الثاني يصعد من الأسفل للأعلى.',
    items: [
      { char: 'ソ', markerAr: 'شرطة شبه عمودية + خط نازل للأسفل' },
      { char: 'ン', markerAr: 'شرطة شبه أفقية + خط صاعد للأعلى' },
    ],
  },
  {
    id: 'sim-k-ku-ta-ke',
    script: 'katakana',
    order: 11,
    titleAr: 'زوايا مائلة بلمسات إضافية',
    subtitleAr: 'ثلاثة حروف كاتاكانا تتشارك نفس الزاوية العلوية المائلة',
    diffTipAr:
      'ク (كو) فارغ من الداخل، タ (تا) يضيف شرطة قصيرة في المنتصف، أما ケ (كيه) فيمتد خطه الأفقي يميناً وينزل منه خط مائل من الوسط.',
    items: [
      { char: 'ク', markerAr: 'زاوية مائلة فارغة من الداخل' },
      { char: 'タ', markerAr: 'شرطة قصيرة داخل الزاوية' },
      { char: 'ケ', markerAr: 'خط أفقي ممتد لليمين وعمود وسطي' },
    ],
  },
  {
    id: 'sim-k-fu-wa-u',
    script: 'katakana',
    order: 12,
    titleAr: 'سقف واحد بعمود أو شرطة',
    subtitleAr: 'تدرّج بصري واضح من خط واحد إلى ثلاثة خطوط',
    diffTipAr:
      'بلا عمود أيسر = フ (فو)، بإضافة عمود قصير على اليسار = ワ (وا)، وبإضافة عمود أيسر وشرطة صغيرة في القمة = ウ (أو).',
    items: [
      { char: 'フ', markerAr: 'خط واحد مقوّس بدون عمود أيسر' },
      { char: 'ワ', markerAr: 'عمود أيسر قصير دون شرطة علوية' },
      { char: 'ウ', markerAr: 'عمود أيسر + شرطة صغيرة في القمة' },
    ],
  },
  {
    id: 'sim-k-ko-yu-yo',
    script: 'katakana',
    order: 13,
    titleAr: 'إطار مفتوح من اليسار',
    subtitleAr: 'الخط السفلي أو الأوسط يغيّر الحرف بالكامل',
    diffTipAr:
      'خطان أفقيان متساويان = コ (كو)، خط سفلي ممتد يبرز للخارج = ユ (يو)، وثلاثة خطوط أفقية متوازية = ヨ (يو).',
    items: [
      { char: 'コ', markerAr: 'خطان أفقيان متساويان' },
      { char: 'ユ', markerAr: 'الخط السفلي يبرز ممتداً للخارج' },
      { char: 'ヨ', markerAr: 'ثلاثة خطوط أفقية متوازية' },
    ],
  },
  {
    id: 'sim-k-a-ma',
    script: 'katakana',
    order: 14,
    titleAr: 'سقف أفقي مائل بختام مختلف',
    subtitleAr: 'بداية متقاربة جداً في الخط الأول واختلاف واضح في الخط الثاني',
    diffTipAr:
      'في ア (آ) ينزل الخط الثاني مقوّساً من الوسط للأسفل، أما في マ (ما) فيختتم بشرطة قصيرة مائلة تلتقي بنهاية الخط الأول.',
    items: [
      { char: 'ア', markerAr: 'خط مقوّس نازل من المنتصف' },
      { char: 'マ', markerAr: 'شرطة مائلة قصيرة في الأسفل' },
    ],
  },
  {
    id: 'sim-k-no-me-na',
    script: 'katakana',
    order: 15,
    titleAr: 'خط مائل منفرد أم متقاطع',
    subtitleAr: 'حروف بسيطة وخفيفة تعتمد على زاوية التقاطع',
    diffTipAr:
      'خط مائل منفرد فقط = ノ (نو)، تقاطع مائل على شكل X = メ (ميه)، وتقاطع خط أفقي مع عمودي ينحني لليسار = ナ (نا).',
    items: [
      { char: 'ノ', markerAr: 'خط مائل واحد فقط' },
      { char: 'メ', markerAr: 'تقاطع مائل (يشبه X)' },
      { char: 'ナ', markerAr: 'تقاطع خط أفقي وعمودي' },
    ],
  },
];

export const SIMILAR_GROUP_BY_ID = new Map(SIMILAR_KANA_GROUPS.map((g) => [g.id, g]));

/** Converts similar-shape groups into KanaGroup objects so they open directly in the Writing Studio */
export const SIMILAR_AS_KANA_GROUPS: KanaGroup[] = SIMILAR_KANA_GROUPS.map((sg) => ({
  id: sg.id,
  script: sg.script,
  order: sg.order,
  titleAr: `تمييز: ${sg.items.map((i) => i.char).join(' · ')}`,
  subtitleAr: sg.titleAr,
  jpLabel: sg.script === 'hiragana' ? '似たひらがな' : '似たカタカナ',
  chars: sg.items.map((i) => i.char),
}));
