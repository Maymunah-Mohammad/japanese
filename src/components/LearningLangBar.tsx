import React from 'react';
import type { LearningLang } from '../data/kanaData';
import { COUNTS_BY_LANG } from '../data/curriculumRegistry';
import { useLang } from '../lib/i18n';

interface LearningLangBarProps {
  value: LearningLang;
  onChange: (next: LearningLang) => void;
  masteredCounts?: Partial<Record<LearningLang, number>>;
  compact?: boolean;
}

export const LearningLangBar: React.FC<LearningLangBarProps> = ({
  value,
  onChange,
  masteredCounts,
  compact = false,
}) => {
  const { L } = useLang();

  const items: Array<{ id: LearningLang; glyph: string; label: string; sub: string }> = [
    {
      id: 'ja',
      glyph: 'あ',
      label: L('اليابانية', 'Japanese'),
      sub: L('هيراغانا · كاتاكانا', 'Hiragana · Katakana'),
    },
    {
      id: 'ko',
      glyph: '한',
      label: L('الكورية', 'Korean'),
      sub: L('الهانغل · 한글', 'Hangul · 한글'),
    },
    {
      id: 'zh',
      glyph: '中',
      label: L('الصينية', 'Chinese'),
      sub: L('الهانزي · HSK 1', 'Hanzi · HSK 1'),
    },
  ];

  return (
    <div className="bg-white border border-washi-border rounded-2xl p-1.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5 flex-1">
        {items.map((item) => {
          const active = value === item.id;
          const mastered = masteredCounts?.[item.id];
          const total = COUNTS_BY_LANG[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex-1 min-w-[115px] flex items-center justify-center gap-2.5 px-3.5 ${
                compact ? 'py-2' : 'py-2.5'
              } rounded-xl border transition ${
                active
                  ? 'bg-navy text-white border-navy shadow-xs'
                  : 'bg-washi/55 text-ink border-transparent hover:bg-washi-deep hover:text-navy'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg font-jp-serif text-base font-bold flex items-center justify-center shrink-0 ${
                  active ? 'bg-vermilion text-white' : 'bg-white text-navy border border-washi-border'
                }`}
              >
                {item.glyph}
              </span>
              <div className="text-start leading-tight">
                <div className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
                  <span>{item.label}</span>
                  {mastered !== undefined && (
                    <span
                      dir="ltr"
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/15 text-washi' : 'bg-white text-ink-muted'
                      }`}
                    >
                      {mastered}/{total}
                    </span>
                  )}
                </div>
                {!compact && (
                  <div className={`text-[10px] mt-0.5 ${active ? 'text-washi/75' : 'text-ink-muted'}`}>
                    {item.sub}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
