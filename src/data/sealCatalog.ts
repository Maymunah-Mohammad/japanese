export interface SealInfo {
  kanji: string;
  id: string;
  readingAr: string;
  romaji: string;
  meaningAr: string;
  meaningEn: string;
  image: string;
}

export const PROFILE_SEALS: SealInfo[] = [
  { kanji: '墨', id: 'sumi', readingAr: 'سُومي', romaji: 'Sumi', meaningAr: 'حبر الخط', meaningEn: 'Sumi Ink', image: '/seals/sumi.jpg' },
  { kanji: '筆', id: 'fude', readingAr: 'فودِه', romaji: 'Fude', meaningAr: 'الفرشاة', meaningEn: 'Brush', image: '/seals/fude.jpg' },
  { kanji: '桜', id: 'sakura', readingAr: 'ساكورا', romaji: 'Sakura', meaningAr: 'زهر الكرز', meaningEn: 'Cherry Blossom', image: '/seals/sakura.jpg' },
  { kanji: '花', id: 'hana', readingAr: 'هانا', romaji: 'Hana', meaningAr: 'زهرة', meaningEn: 'Flower', image: '/seals/hana.jpg' },
  { kanji: '月', id: 'tsuki', readingAr: 'تسوكي', romaji: 'Tsuki', meaningAr: 'قمر', meaningEn: 'Moon', image: '/seals/tsuki.jpg' },
  { kanji: '海', id: 'umi', readingAr: 'أومي', romaji: 'Umi', meaningAr: 'بحر', meaningEn: 'Ocean', image: '/seals/umi.jpg' },
  { kanji: '風', id: 'kaze', readingAr: 'كازيه', romaji: 'Kaze', meaningAr: 'نسيم', meaningEn: 'Wind', image: '/seals/kaze.jpg' },
  { kanji: '和', id: 'wa', readingAr: 'وا', romaji: 'Wa', meaningAr: 'تناغم وسلام', meaningEn: 'Harmony', image: '/seals/wa.jpg' },
  { kanji: '光', id: 'hikari', readingAr: 'هيكاري', romaji: 'Hikari', meaningAr: 'نور', meaningEn: 'Light', image: '/seals/hikari.jpg' },
  { kanji: '心', id: 'kokoro', readingAr: 'كوكورو', romaji: 'Kokoro', meaningAr: 'قلب وروح', meaningEn: 'Heart & Spirit', image: '/seals/kokoro.jpg' },
  { kanji: '山', id: 'yama', readingAr: 'ياما', romaji: 'Yama', meaningAr: 'جبل', meaningEn: 'Mountain', image: '/seals/yama.jpg' },
];

export const SEAL_BY_KANJI = new Map<string, SealInfo>(
  PROFILE_SEALS.map((s) => [s.kanji, s])
);
