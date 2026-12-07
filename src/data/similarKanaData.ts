import type { KanaGroup, KanaScript, LearningLang } from './kanaData';
import { getScriptLanguage } from './kanaData';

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

  // ============== KOREAN HANGUL SIMILAR SHAPES ==============
  {
    id: 'sim-ko-a-eo',
    script: 'hangul_vowels',
    order: 16,
    titleAr: 'اتجاه الشرطة الجانبية (يمين أم يسار)',
    titleEn: 'Side Dash Direction (Right vs. Left)',
    subtitleAr: 'نفس العمود والشرطة لكن اتجاه الشرطة يغيّر الصوت بالكامل',
    subtitleEn: 'Same vertical stem—only the side dash direction flips',
    diffTipAr:
      'إذا اتجهت الشرطة نحو اليمين فهو ㅏ (آ)، وإذا اتجهت نحو اليسار فهو ㅓ (أو خفيفة).',
    diffTipEn:
      'Dash pointing right = ㅏ (a); dash pointing left = ㅓ (eo).',
    items: [
      { char: 'ㅏ', markerAr: 'شرطة قصيرة نحو اليمين', markerEn: 'Short dash pointing right' },
      { char: 'ㅓ', markerAr: 'شرطة قصيرة نحو اليسار', markerEn: 'Short dash pointing left' },
    ],
  },
  {
    id: 'sim-ko-o-u',
    script: 'hangul_vowels',
    order: 17,
    titleAr: 'شرطة فوق الخط أم تحته',
    titleEn: 'Dash Above vs. Below the Bar',
    subtitleAr: 'خط أفقي واحد يتغيّر نطقه بموضع الشرطة العمودية',
    subtitleEn: 'One horizontal line—check if the vertical tick points up or down',
    diffTipAr:
      'الشرطة فوق الخط الأفقي = ㅗ (أوه — كالشمس فوق الأفق)، والشرطة تحت الخط الأفقي = ㅜ (أو — للأسفل).',
    diffTipEn:
      'Tick pointing up (above the horizon) = ㅗ (o); tick pointing down = ㅜ (u).',
    items: [
      { char: 'ㅗ', markerAr: 'شرطة قصيرة للأعلى فوق الخط', markerEn: 'Short tick pointing up' },
      { char: 'ㅜ', markerAr: 'شرطة قصيرة للأسفل تحت الخط', markerEn: 'Short tick pointing down' },
    ],
  },
  {
    id: 'sim-ko-ae-e',
    script: 'hangul_vowels',
    order: 18,
    titleAr: 'عمودان متوازيان بشرطة داخلية أم خارجية',
    titleEn: 'Two Stems: Inner Bridge vs. Outer Tick',
    subtitleAr: 'حرفا علة مركّبان متقاربان جداً في الشكل',
    subtitleEn: 'Two compound vowels that look almost identical at a glance',
    diffTipAr:
      'في ㅐ (إيه مفتوحة) تصل الشرطة بين العمودين من الداخل كحرف H، أما في ㅔ (إيه) فتخرج الشرطة لليسار خارج العمودين.',
    diffTipEn:
      'In ㅐ (ae) the bar sits inside connecting both stems (like H); in ㅔ (e) the tick sticks out to the left.',
    items: [
      { char: 'ㅐ', markerAr: 'شرطة داخلية تصل العمودين (H)', markerEn: 'Inner bar between the two stems' },
      { char: 'ㅔ', markerAr: 'شرطة خارجية على اليسار', markerEn: 'Outer tick on the left' },
    ],
  },
  {
    id: 'sim-ko-g-n-d',
    script: 'hangul_consonants',
    order: 19,
    titleAr: 'زوايا قائمة بثلاث وضعيات',
    titleEn: 'Right-Angle Consonants',
    subtitleAr: 'ثلاثة سواكن أساسية تُبنى من نفس الفكرة الهندسية',
    subtitleEn: 'Three foundational consonants built from simple right angles',
    diffTipAr:
      'سقف وجدار أيمن = ㄱ (غ/ك)، جدار أيسر وقاعدة = ㄴ (ن)، وبإضافة سقف علوي فوق ㄴ يصبح ㄷ (د/ت).',
    diffTipEn:
      'Top + right wall = ㄱ (g/k); left wall + base = ㄴ (n); add a top lid to ㄴ for ㄷ (d/t).',
    items: [
      { char: 'ㄱ', markerAr: 'زاوية علوية يمنى', markerEn: 'Top + right corner' },
      { char: 'ㄴ', markerAr: 'زاوية سفلية يسرى', markerEn: 'Left + bottom corner' },
      { char: 'ㄷ', markerAr: 'مفتوح من اليمين بسقف وقاعدة', markerEn: 'Open right with top & base' },
    ],
  },
  {
    id: 'sim-ko-m-b-p',
    script: 'hangul_consonants',
    order: 20,
    titleAr: 'المربع المغلق والعمودان المرتفعان',
    titleEn: 'Closed Box vs. Extended Pillars',
    subtitleAr: 'حروف مربّعة الشكل تختلف في بروز الخطوط العلوية أو العرضية',
    subtitleEn: 'Boxy consonants distinguished by extending lines',
    diffTipAr:
      'مربع مغلق بسيط = ㅁ (م)، مربع ترتفع جوانبه للأعلى كالكأس = ㅂ (ب)، وسقف وقاعدة بارزان مع عمودين بالوسط = ㅍ (پ).',
    diffTipEn:
      'Simple closed box = ㅁ (m); open-top cup with rising sides = ㅂ (b); wide top & bottom bars over 2 pillars = ㅍ (p).',
    items: [
      { char: 'ㅁ', markerAr: 'مربع مغلق من 4 جهات', markerEn: 'Simple closed square' },
      { char: 'ㅂ', markerAr: 'جانبان يرتفعان فوق الخط الوسطي', markerEn: 'Two sides rising above center' },
      { char: 'ㅍ', markerAr: 'سقف وقاعدة عريضان فوق عمودين', markerEn: 'Wide top/bottom bars + 2 pillars' },
    ],
  },
  {
    id: 'sim-ko-s-j-ch',
    script: 'hangul_consonants',
    order: 21,
    titleAr: 'التدرّج من ㅅ إلى ㅈ ثم ㅊ',
    titleEn: 'Progressive Steps: ㅅ → ㅈ → ㅊ',
    subtitleAr: 'كل خط إضافي في الأعلى يغيّر الصوت بوضوح',
    subtitleEn: 'Each extra stroke at the top shifts the sound clearly',
    diffTipAr:
      'خطان مائلان فقط = ㅅ (س)، بإضافة سقف أفقي = ㅈ (ج)، وبإضافة شرطة صغيرة فوق السقف = ㅊ (تش).',
    diffTipEn:
      'Two slanted legs = ㅅ (s); add a flat roof = ㅈ (j); add a top tick above the roof = ㅊ (ch).',
    items: [
      { char: 'ㅅ', markerAr: 'ساقان مائلتان بلا سقف', markerEn: 'Two legs, no roof' },
      { char: 'ㅈ', markerAr: 'سقف أفقي فوق الساقين', markerEn: 'Flat roof over legs' },
      { char: 'ㅊ', markerAr: 'شرطة صغيرة فوق السقف', markerEn: 'Top tick above the roof' },
    ],
  },

  // ============== CHINESE HANZI SIMILAR SHAPES ==============
  {
    id: 'sim-zh-ri-mu',
    script: 'hanzi',
    order: 22,
    titleAr: 'خط واحد أم خطان بالداخل',
    titleEn: 'One Inner Bar vs. Two Inner Bars',
    subtitleAr: 'نفس المستطيل العمودي والفرق في عدد الخطوط الداخلية',
    subtitleEn: 'Identical vertical frame—count the horizontal bars inside',
    diffTipAr:
      'خط أفقي واحد في الوسط = 日 (شمس / يوم)، وخطان أفقيان بالداخل = 目 (عين).',
    diffTipEn:
      'One horizontal line inside = 日 (sun / day); two horizontal lines inside = 目 (eye).',
    items: [
      { char: '日', markerAr: 'خط أفقي واحد داخل المستطيل', markerEn: '1 inner horizontal line' },
      { char: '目', markerAr: 'خطان أفقيان داخل المستطيل', markerEn: '2 inner horizontal lines' },
    ],
  },
  {
    id: 'sim-zh-ren-da-tian',
    script: 'hanzi',
    order: 23,
    titleAr: 'إنسان ثم كبير ثم سماء',
    titleEn: 'Person → Big → Sky',
    subtitleAr: 'ثلاثة رموز متدرجة بإضافة خط أفقي في كل مرة',
    subtitleEn: 'A visual progression adding one horizontal bar at a time',
    diffTipAr:
      'قدمان فقط = 人 (إنسان)، مع خط أفقي واحد = 大 (كبير)، ومع خطين أفقيين فوقه = 天 (سماء).',
    diffTipEn:
      'Two legs only = 人 (person); add 1 horizontal bar = 大 (big); add a 2nd bar on top = 天 (sky).',
    items: [
      { char: '人', markerAr: 'ساقان متساندتان فقط', markerEn: 'Two leaning strokes only' },
      { char: '大', markerAr: 'خط أفقي واحد (ذراعان مفتوحتان)', markerEn: '1 horizontal bar' },
      { char: '天', markerAr: 'خطان أفقيان (فوق الإنسان = سماء)', markerEn: '2 horizontal bars on top' },
    ],
  },
  {
    id: 'sim-zh-tu-wang',
    script: 'hanzi',
    order: 24,
    titleAr: 'الأرض والملك — خط علوي إضافي',
    titleEn: 'Earth vs. King',
    subtitleAr: 'عمود وسطي وقاعدة عريضة مع خط علوي يفرق بينهما',
    subtitleEn: 'Same center pillar and wide base—check the top bar',
    diffTipAr:
      'في 土 (أرض) يوجد خطان أفقيان فقط ويبرز العمود للأعلى، أما 王 (ملك) فله ثلاثة خطوط أفقية وسقف علوي مغلق.',
    diffTipEn:
      '土 (earth) has 2 horizontal bars with the vertical poking up; 王 (king) adds a 3rd horizontal bar across the top.',
    items: [
      { char: '土', markerAr: 'خطان أفقيان وعمود بارز للأعلى', markerEn: '2 horizontal bars, open top' },
      { char: '王', markerAr: 'ثلاثة خطوط أفقية بسقف علوي', markerEn: '3 horizontal bars, flat top' },
    ],
  },
  {
    id: 'sim-zh-zuo-you',
    script: 'hanzi',
    order: 25,
    titleAr: 'اليسار واليمين — الداخل يصنع الفرق',
    titleEn: 'Left vs. Right',
    subtitleAr: 'بداية متطابقة والفرق في الرمز الصغير بالأسفل',
    subtitleEn: 'Identical top frame—look at the inner component at bottom-right',
    diffTipAr:
      'الرمز 左 (يسار) يحتوي بالأسفل على 工 (عمل)، أما 右 (يمين) فيحتوي على مربع الفم 口.',
    diffTipEn:
      '左 (left) holds 工 inside at the bottom; 右 (right) holds the square 口 (mouth).',
    items: [
      { char: '左', markerAr: 'يحتوي على 工 في الأسفل', markerEn: 'Contains 工 at the bottom' },
      { char: '右', markerAr: 'يحتوي على مربع 口 في الأسفل', markerEn: 'Contains box 口 at the bottom' },
    ],
  },
  {
    id: 'sim-zh-xiao-shui',
    script: 'hanzi',
    order: 26,
    titleAr: 'عمود بخطاف مع نقاط أم أجنحة',
    titleEn: 'Center Hook: Dots vs. Flowing Wings',
    subtitleAr: 'كلاهما يبدأ بعمود وسطي مع خطاف لليسار',
    subtitleEn: 'Both center on a vertical hook stroke',
    diffTipAr:
      '小 (صغير) تحيط بعموده نقطتان صغيرتان منفصلتان، أما 水 (ماء) فتحيط به أجنحة مائلة متصلة تشبه تدفق الماء.',
    diffTipEn:
      '小 (small) has two simple separate side dots; 水 (water) has sweeping angled strokes on both sides.',
    items: [
      { char: '小', markerAr: 'نقطتان منفصلتان على الجانبين', markerEn: 'Two simple side dots' },
      { char: '水', markerAr: 'جناحان مائلان متدفقان', markerEn: 'Sweeping angled side strokes' },
    ],
  },
  {
    id: 'sim-zh-shang-xia',
    script: 'hanzi',
    order: 27,
    titleAr: 'أعلى وأسفل — خط الأساس في القاعدة أم القمة',
    titleEn: 'Up vs. Down',
    subtitleAr: 'رمزان متعاكسان تماماً في موضع الخط الأفقي العريض',
    subtitleEn: 'Opposites showing direction relative to the horizon bar',
    diffTipAr:
      'في 上 (أعلى) يكون الخط العريض في الأسفل والرمز يرتفع فوقه، أما في 下 (أسفل) فالخط العريض في الأعلى والرمز ينزل تحته.',
    diffTipEn:
      'In 上 (up) the wide base sits at the bottom with strokes rising above; in 下 (down) the wide bar is on top with strokes hanging below.',
    items: [
      { char: '上', markerAr: 'خط عريض بالأسفل وعمود صاعد فوقه', markerEn: 'Wide bar at bottom, rising up' },
      { char: '下', markerAr: 'خط عريض بالأعلى وعمود نازل تحته', markerEn: 'Wide bar at top, pointing down' },
    ],
  },
];

export const SIMILAR_GROUP_BY_ID = new Map(SIMILAR_KANA_GROUPS.map((g) => [g.id, g]));

export function getSimilarGroupsForLang(lang: LearningLang): SimilarKanaGroup[] {
  return SIMILAR_KANA_GROUPS.filter((g) => getScriptLanguage(g.script) === lang);
}

/** Converts similar-shape groups into KanaGroup objects so they open directly in the Writing Studio */
export const SIMILAR_AS_KANA_GROUPS: KanaGroup[] = SIMILAR_KANA_GROUPS.map((sg) => ({
  id: sg.id,
  script: sg.script,
  order: sg.order,
  titleAr: `تمييز: ${sg.items.map((i) => i.char).join(' · ')}`,
  subtitleAr: sg.titleAr,
  jpLabel:
    sg.script === 'hiragana'
      ? '似たひらがな'
      : sg.script === 'katakana'
        ? '似たカタカナ'
        : sg.script === 'hanzi'
          ? '形近字'
          : '비슷한 글자',
  chars: sg.items.map((i) => i.char),
}));
