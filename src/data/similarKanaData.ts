import type { KanaGroup, KanaScript } from './kanaData';

export interface SimilarKanaItem {
  char: string;
  markerAr: string;
  markerEn: string;
}

export interface SimilarKanaGroup {
  id: string;
  script: KanaScript;
  order: number;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  diffTipAr: string;
  diffTipEn: string;
  items: SimilarKanaItem[];
}

export const SIMILAR_KANA_GROUPS: SimilarKanaGroup[] = [
  // ============== HIRAGANA SIMILAR SHAPES ==============
  {
    id: 'sim-h-e-n',
    script: 'hiragana',
    order: 1,
    titleAr: 'انحناء سفلي متشابه',
    titleEn: 'Similar Bottom Wave',
    subtitleAr: 'نفس التموج السفلي تقريباً لكن القمة تختلف تماماً',
    subtitleEn: 'Almost the same bottom flow, but completely different tops',
    diffTipAr:
      'انظري لأعلى الحرف: إذا وُجدت شرطة صغيرة منفصلة في القمة وخط أفقي علوي فهو え (إيه)، أما الخط الواحد المتصل دون شرطة فهو ん (ن).',
    diffTipEn:
      'Look at the top: a separate small dash with a horizontal roof means え (e), while one continuous stroke without a top dash is ん (n).',
    items: [
      { char: 'え', markerAr: 'شرطة علوية منفصلة + زاوية أفقية', markerEn: 'Separate top dash + horizontal top bar' },
      { char: 'ん', markerAr: 'خط واحد متصل بلا شرطة في الأعلى', markerEn: 'One continuous stroke, no top dash' },
    ],
  },
  {
    id: 'sim-h-wa-re-ne',
    script: 'hiragana',
    order: 2,
    titleAr: 'عمود متعرّج ونهايات مختلفة',
    titleEn: 'Same Stem, Three Endings',
    subtitleAr: 'ثلاثة حروف تبدأ بنفس العمود والفرق كله في النهاية اليمنى',
    subtitleEn: 'All three share the same vertical stem—focus on the right tail',
    diffTipAr:
      'ركّزي على الطرف الأيمن السفلي فقط: قوس دائري ناعم = わ (وا)، ذيل مفتوح يرتفع للخارج = れ (ريه)، وعقدة دائرية صغيرة مغلقة = ね (نيه).',
    diffTipEn:
      'Check the lower-right ending: smooth inward curve = わ (wa), outward flicked tail = れ (re), small closed loop = ね (ne).',
    items: [
      { char: 'わ', markerAr: 'نهاية مقوّسة واسعة للداخل', markerEn: 'Wide inward curve' },
      { char: 'れ', markerAr: 'ذيل مفتوح ينحني للخارج', markerEn: 'Open tail flicking outward' },
      { char: 'ね', markerAr: 'عقدة دائرية صغيرة في الأسفل', markerEn: 'Small closed loop at bottom-right' },
    ],
  },
  {
    id: 'sim-h-nu-me',
    script: 'hiragana',
    order: 3,
    titleAr: 'تقاطع ناعم بعقدة أو بدونها',
    titleEn: 'Crossed Curves: Loop vs. Open',
    subtitleAr: 'حرفان متطابقان في البداية وتفصل بينهما عقدة صغيرة',
    subtitleEn: 'Identical crossed start—only the tiny ending loop differs',
    diffTipAr:
      'كلاهما يبدأ بخطين متقاطعين، لكن ぬ (نو) يُختتم بعقدة صغيرة في الأسفل يميناً، بينما め (ميه) ينتهي بقوس مفتوح دون عقدة.',
    diffTipEn:
      'Both begin with two crossing curves, but ぬ (nu) finishes with a small loop at the bottom-right, whereas め (me) stays open.',
    items: [
      { char: 'ぬ', markerAr: 'ينتهي بعقدة دائرية صغيرة', markerEn: 'Ends in a small loop' },
      { char: 'め', markerAr: 'قوس مفتوح دون أي عقدة', markerEn: 'Open curve with no loop' },
    ],
  },
  {
    id: 'sim-h-ru-ro',
    script: 'hiragana',
    order: 4,
    titleAr: 'حلقة سفلية أم قوس مفتوح',
    titleEn: 'Bottom Loop vs. Open 3-Shape',
    subtitleAr: 'شكل متطابق يشبه الرقم 3 مع فرق وحيد في النهاية',
    subtitleEn: 'Identical "3" shape with one simple difference at the end',
    diffTipAr:
      'وجود الحلقة الدائرية الصغيرة في نهاية الحرف يعني る (رو)، وإذا بقي القوس مفتوحاً دون حلقة فهو ろ (روه).',
    diffTipEn:
      'A small closed loop at the bottom marks る (ru); if the bottom remains open without a loop, it is ろ (ro).',
    items: [
      { char: 'る', markerAr: 'ينتهي بحلقة مغلقة صغيرة', markerEn: 'Ends with a small closed loop' },
      { char: 'ろ', markerAr: 'نهاية مفتوحة بدون حلقة', markerEn: 'Open ending, no loop' },
    ],
  },
  {
    id: 'sim-h-a-o',
    script: 'hiragana',
    order: 5,
    titleAr: 'حلقة عريضة مع نقطة أو بدونها',
    titleEn: 'Wide Loop: With or Without Dot',
    subtitleAr: 'كلاهما يبدأ بتقاطع ويلتف في حلقة دائرية كبيرة',
    subtitleEn: 'Both start with a cross and wrap into a wide rounded loop',
    diffTipAr:
      'ابحثي عن الشرطة الصغيرة المنفصلة في الزاوية العليا اليمنى: إن وُجدت فهو お (أوه)، وإذا غابت مع تقاطع أوسع في الوسط فهو あ (آ).',
    diffTipEn:
      'Look for the separate dash in the upper-right corner: if present, it is お (o); without it, it is あ (a).',
    items: [
      { char: 'あ', markerAr: 'دون شرطة جانبية منفصلة', markerEn: 'No separate side dash' },
      { char: 'お', markerAr: 'شرطة صغيرة منفصلة أعلى اليمين', markerEn: 'Separate dash at upper-right' },
    ],
  },
  {
    id: 'sim-h-ha-ho-ma',
    script: 'hiragana',
    order: 6,
    titleAr: 'خطوط أفقية وعقدة سفلية',
    titleEn: 'Horizontal Bars & Left Stem',
    subtitleAr: 'التمييز بعدد الخطوط الأفقية ووجود العمود الأيسر',
    subtitleEn: 'Distinguish by the number of horizontal bars and the left vertical line',
    diffTipAr:
      'は (ها) له عمود أيسر وخط أفقي واحد، ほ (هو) له عمود أيسر وخطان أفقيان لا يبرز فوقهما العمود الأيمن، أما ま (ما) فبلا عمود أيسر وعموده يبرز للأعلى.',
    diffTipEn:
      'は (ha) has a left stem + 1 horizontal bar, ほ (ho) has a left stem + 2 bars (capped top), and ま (ma) has no left stem with its center line poking above.',
    items: [
      { char: 'は', markerAr: 'عمود أيسر + خط أفقي واحد', markerEn: 'Left stem + 1 horizontal bar' },
      { char: 'ほ', markerAr: 'عمود أيسر + خطان أفقيان', markerEn: 'Left stem + 2 horizontal bars' },
      { char: 'ま', markerAr: 'بلا عمود أيسر + خطان أفقيان', markerEn: 'No left stem + 2 bars' },
    ],
  },
  {
    id: 'sim-h-sa-ki-chi',
    script: 'hiragana',
    order: 7,
    titleAr: 'خطوط أفقية واتجاه القوس',
    titleEn: 'Bars & Bottom Curve Direction',
    subtitleAr: 'حروف تتشابه في الأعلى وتختلف في عدد الخطوط واتجاه القوس',
    subtitleEn: 'Similar top strokes—differ in bar count and curve direction',
    diffTipAr:
      'خطان أفقيان = き (كي)، خط أفقي واحد مع قوس مفتوح لليسار = さ (سا)، وخط أفقي واحد مع قوس بارز لليمين يشبه 5 = ち (تشي).',
    diffTipEn:
      'Two horizontal bars = き (ki); one bar with a left-facing bottom curve = さ (sa); one bar with a right-bulging "5" curve = ち (chi).',
    items: [
      { char: 'さ', markerAr: 'خط أفقي واحد + قوس لليسار', markerEn: '1 bar + left-facing curve' },
      { char: 'き', markerAr: 'خطان أفقيان متوازيان', markerEn: '2 parallel horizontal bars' },
      { char: 'ち', markerAr: 'خط واحد + قوس بارز لليمين', markerEn: '1 bar + right-facing curve' },
    ],
  },
  {
    id: 'sim-h-i-ri-ko',
    script: 'hiragana',
    order: 8,
    titleAr: 'خطان قصيران بوضعيات مختلفة',
    titleEn: 'Two Short Strokes, Different Angles',
    subtitleAr: 'حروف مكوّنة من خطين فقط يختلف طولهما واتجاههما',
    subtitleEn: 'Two-stroke kana distinguished by length and orientation',
    diffTipAr:
      'في い (إي) الخط الأيسر هو الأطول، وفي り (ري) الخط الأيمن هو الأطول وينحني للأسفل، أما こ (كو) فخطاه أفقيان.',
    diffTipEn:
      'In い (i) the left stroke is longer; in り (ri) the right stroke is longer and sweeps down; in こ (ko) both strokes are horizontal.',
    items: [
      { char: 'い', markerAr: 'عموديان: الأيسر أطول', markerEn: 'Vertical pair: left is longer' },
      { char: 'り', markerAr: 'عموديان: الأيمن أطول', markerEn: 'Vertical pair: right is longer' },
      { char: 'こ', markerAr: 'خطان أفقيان متقابلان', markerEn: 'Two horizontal strokes' },
    ],
  },

  // ============== KATAKANA SIMILAR SHAPES ==============
  {
    id: 'sim-k-shi-tsu',
    script: 'katakana',
    order: 9,
    titleAr: 'شرطتان وخط مائل — أشهر تشابه',
    titleEn: 'The Classic Katakana Pair',
    subtitleAr: 'اتجاه الخط الثالث وترتيب الشرطتين يصنعان الفرق الكامل',
    subtitleEn: 'Dash alignment and the third stroke direction tell them apart',
    diffTipAr:
      'في シ (شي) تصطف الشرطتان عمودياً والخط الثالث يصعد من الأسفل للأعلى، أما في ツ (تسو) فتصطف الشرطتان أفقياً والخط الثالث ينزل من الأعلى للأسفل.',
    diffTipEn:
      'In シ (shi) the two dashes stack vertically and the long stroke sweeps upward; in ツ (tsu) the dashes sit side-by-side and the long stroke sweeps downward.',
    items: [
      { char: 'シ', markerAr: 'شرطتان عموديتان + خط صاعد للأعلى', markerEn: 'Vertical dashes + upward sweep' },
      { char: 'ツ', markerAr: 'شرطتان أفقيتان + خط نازل للأسفل', markerEn: 'Horizontal dashes + downward sweep' },
    ],
  },
  {
    id: 'sim-k-so-n',
    script: 'katakana',
    order: 10,
    titleAr: 'شرطة واحدة وخط مائل معاكس',
    titleEn: 'One Dash, Opposite Sweep',
    subtitleAr: 'نفس قاعدة シ و ツ لكن بشرطة واحدة فقط',
    subtitleEn: 'Same rule as シ / ツ, just with a single dash',
    diffTipAr:
      'في ソ (سو) الشرطة شبه عمودية والخط الثاني ينزل من الأعلى للأسفل، بينما في ン (ن) الشرطة شبه أفقية والخط الثاني يصعد من الأسفل للأعلى.',
    diffTipEn:
      'In ソ (so) the dash is steeper and the long stroke goes downward; in ン (n) the dash is flatter and the long stroke sweeps upward.',
    items: [
      { char: 'ソ', markerAr: 'شرطة شبه عمودية + خط نازل للأسفل', markerEn: 'Steep dash + downward sweep' },
      { char: 'ン', markerAr: 'شرطة شبه أفقية + خط صاعد للأعلى', markerEn: 'Flat dash + upward sweep' },
    ],
  },
  {
    id: 'sim-k-ku-ta-ke',
    script: 'katakana',
    order: 11,
    titleAr: 'زوايا مائلة بلمسات إضافية',
    titleEn: 'Angled Corners with Extra Marks',
    subtitleAr: 'ثلاثة حروف كاتاكانا تتشارك نفس الزاوية العلوية المائلة',
    subtitleEn: 'Three katakana sharing a similar slanted corner',
    diffTipAr:
      'ク (كو) فارغ من الداخل، タ (تا) يضيف شرطة قصيرة في المنتصف، أما ケ (كيه) فيمتد خطه الأفقي يميناً وينزل منه خط مائل من الوسط.',
    diffTipEn:
      'ク (ku) is open inside, タ (ta) adds a short inner dash, and ケ (ke) extends its horizontal bar to the right with a center drop.',
    items: [
      { char: 'ク', markerAr: 'زاوية مائلة فارغة من الداخل', markerEn: 'Empty slanted corner' },
      { char: 'タ', markerAr: 'شرطة قصيرة داخل الزاوية', markerEn: 'Short dash inside the corner' },
      { char: 'ケ', markerAr: 'خط أفقي ممتد لليمين وعمود وسطي', markerEn: 'Extended top bar + middle stroke' },
    ],
  },
  {
    id: 'sim-k-fu-wa-u',
    script: 'katakana',
    order: 12,
    titleAr: 'سقف واحد بعمود أو شرطة',
    titleEn: 'Same Roof, Step-by-Step Additions',
    subtitleAr: 'تدرّج بصري واضح من خط واحد إلى ثلاثة خطوط',
    subtitleEn: 'Clear visual progression from 1 stroke to 3 strokes',
    diffTipAr:
      'بلا عمود أيسر = フ (فو)، بإضافة عمود قصير على اليسار = ワ (وا)، وبإضافة عمود أيسر وشرطة صغيرة في القمة = ウ (أو).',
    diffTipEn:
      'No left stroke = フ (fu); add a short left vertical = ワ (wa); add both a left stroke and a top dash = ウ (u).',
    items: [
      { char: 'フ', markerAr: 'خط واحد مقوّس بدون عمود أيسر', markerEn: 'Single curved corner, no left wall' },
      { char: 'ワ', markerAr: 'عمود أيسر قصير دون شرطة علوية', markerEn: 'Short left wall, no top dash' },
      { char: 'ウ', markerAr: 'عمود أيسر + شرطة صغيرة في القمة', markerEn: 'Left wall + top vertical dash' },
    ],
  },
  {
    id: 'sim-k-ko-yu-yo',
    script: 'katakana',
    order: 13,
    titleAr: 'إطار مفتوح من اليسار',
    titleEn: 'Left-Open Box Shapes',
    subtitleAr: 'الخط السفلي أو الأوسط يغيّر الحرف بالكامل',
    subtitleEn: 'The bottom or middle line changes the entire character',
    diffTipAr:
      'خطان أفقيان متساويان = コ (كو)، خط سفلي ممتد يبرز للخارج = ユ (يو)، وثلاثة خطوط أفقية متوازية = ヨ (يو).',
    diffTipEn:
      'Two equal horizontal bars = コ (ko); an extended wide base = ユ (yu); three parallel horizontal bars = ヨ (yo).',
    items: [
      { char: 'コ', markerAr: 'خطان أفقيان متساويان', markerEn: '2 equal horizontal bars' },
      { char: 'ユ', markerAr: 'الخط السفلي يبرز ممتداً للخارج', markerEn: 'Extended bottom bar sticking out' },
      { char: 'ヨ', markerAr: 'ثلاثة خطوط أفقية متوازية', markerEn: '3 parallel horizontal bars' },
    ],
  },
  {
    id: 'sim-k-a-ma',
    script: 'katakana',
    order: 14,
    titleAr: 'سقف أفقي مائل بختام مختلف',
    titleEn: 'Top Roof with Different Second Stroke',
    subtitleAr: 'بداية متقاربة جداً في الخط الأول واختلاف واضح في الخط الثاني',
    subtitleEn: 'Nearly identical first stroke, distinct second stroke',
    diffTipAr:
      'في ア (آ) ينزل الخط الثاني مقوّساً من الوسط للأسفل، أما في マ (ما) فيختتم بشرطة قصيرة مائلة تلتقي بنهاية الخط الأول.',
    diffTipEn:
      'In ア (a) the second stroke curves down from the center; in マ (ma) a short diagonal dash touches the end of the first stroke.',
    items: [
      { char: 'ア', markerAr: 'خط مقوّس نازل من المنتصف', markerEn: 'Curved drop from the center' },
      { char: 'マ', markerAr: 'شرطة مائلة قصيرة في الأسفل', markerEn: 'Short diagonal dash at bottom' },
    ],
  },
  {
    id: 'sim-k-no-me-na',
    script: 'katakana',
    order: 15,
    titleAr: 'خط مائل منفرد أم متقاطع',
    titleEn: 'Single Slash vs. Crossed Strokes',
    subtitleAr: 'حروف بسيطة وخفيفة تعتمد على زاوية التقاطع',
    subtitleEn: 'Minimalist shapes distinguished by how strokes cross',
    diffTipAr:
      'خط مائل منفرد فقط = ノ (نو)، تقاطع مائل على شكل X = メ (ميه)، وتقاطع خط أفقي مع عمودي ينحني لليسار = ナ (نا).',
    diffTipEn:
      'Single diagonal slash = ノ (no); slanted X cross = メ (me); horizontal bar crossed by a vertical curving left = ナ (na).',
    items: [
      { char: 'ノ', markerAr: 'خط مائل واحد فقط', markerEn: 'One diagonal slash' },
      { char: 'メ', markerAr: 'تقاطع مائل (يشبه X)', markerEn: 'Diagonal X cross' },
      { char: 'ナ', markerAr: 'تقاطع خط أفقي وعمودي', markerEn: 'Horizontal + vertical cross' },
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
