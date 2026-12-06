import React from 'react';
import { SEAL_BY_KANJI } from '../data/sealCatalog';

interface HankoBadgeProps {
  text: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showKanjiCorner?: boolean;
}

export const HankoBadge: React.FC<HankoBadgeProps> = ({
  text,
  color = '#C83E37',
  size = 'md',
  className = '',
  showKanjiCorner = true,
}) => {
  const seal = SEAL_BY_KANJI.get(text);

  const sizeClasses = {
    sm: 'w-9 h-9 rounded-xl border-[1.5px]',
    md: 'w-12 h-12 rounded-2xl border-2',
    lg: 'w-20 h-20 rounded-2xl border-2',
  }[size];

  const cornerClasses = {
    sm: 'w-4 h-4 text-[9px] -bottom-1 -left-1 rounded',
    md: 'w-5 h-5 text-[11px] -bottom-1 -left-1 rounded-md',
    lg: 'w-7 h-7 text-sm -bottom-1.5 -left-1.5 rounded-lg',
  }[size];

  if (seal) {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 bg-washi shadow-2xs select-none ${sizeClasses} ${className}`}
        style={{ borderColor: color }}
        title={`${seal.kanji} · ${seal.readingAr} — ${seal.meaningAr}`}
      >
        <img
          src={seal.image}
          alt={`${seal.readingAr} — ${seal.meaningAr}`}
          className="w-full h-full object-cover rounded-[inherit]"
          loading="lazy"
        />
        {showKanjiCorner && (
          <span
            className={`absolute flex items-center justify-center font-jp-serif font-bold shadow-xs leading-none ${cornerClasses}`}
            style={{
              backgroundColor: color,
              color: color.toUpperCase() === '#F5EFE6' ? '#162447' : '#FFFFFF',
            }}
          >
            {seal.kanji}
          </span>
        )}
      </div>
    );
  }

  const fallbackTextSize = {
    sm: 'text-xs',
    md: 'text-base',
    lg: 'text-2xl',
  }[size];

  return (
    <div
      className={`inline-flex items-center justify-center font-jp-serif font-bold select-none shrink-0 ${sizeClasses} ${fallbackTextSize} ${className}`}
      style={{
        color,
        borderColor: color,
        backgroundColor: `${color}12`,
        transform: 'rotate(-2deg)',
      }}
      title="ختم الهانكو الياباني"
    >
      <span className="leading-none">{text || '墨'}</span>
    </div>
  );
};
