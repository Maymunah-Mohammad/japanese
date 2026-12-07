import React from 'react';
import type { LearningLang } from '../data/kanaData';
import { useLang } from '../lib/i18n';

interface BotanicalDecorProps {
  lang: LearningLang;
  /** 'hero' blends fine-art botanical painting into dark navy hero banners; 'footer' frames the white footer cleanly */
  placement: 'hero' | 'footer';
}

const HERO_ART: Record<LearningLang, { src: string; alt: string }> = {
  ja: { src: '/decor/hero-ja.jpg', alt: 'Sakura blossoms' },
  ko: { src: '/decor/hero-ko.jpg', alt: 'Mugunghwa blossoms' },
  zh: { src: '/decor/hero-zh.jpg', alt: 'Plum blossoms' },
};

const FOOTER_ART: Record<LearningLang, { src: string; alt: string }> = {
  ja: { src: '/decor/footer-ja.jpg', alt: 'Sakura sprig' },
  ko: { src: '/decor/footer-ko.jpg', alt: 'Mugunghwa sprig' },
  zh: { src: '/decor/footer-zh.jpg', alt: 'Plum blossom sprig' },
};

/**
 * Fine-art East Asian botanical illustrations for Hero banners & Footer:
 * - ja: Sakura (桜) cherry blossom branch
 * - zh: Plum Blossom (梅花 / Meihua) ink & watercolor branch
 * - ko: Mugunghwa (무궁화 / Rose of Sharon) watercolor blooms
 */
export const BotanicalDecor: React.FC<BotanicalDecorProps> = ({ lang, placement }) => {
  const { isEn } = useLang();

  if (placement === 'hero') {
    const art = HERO_ART[lang];
    const maskGradient =
      'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 34%, rgba(0,0,0,0.45) 56%, rgba(0,0,0,0) 78%)';

    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <img
          key={art.src}
          src={art.src}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-45 sm:opacity-85 lg:opacity-95 transition-opacity duration-500"
          style={{
            transform: isEn ? 'none' : 'scaleX(-1)',
            WebkitMaskImage: maskGradient,
            maskImage: maskGradient,
          }}
        />
        {/* Extra gentle readability vignette behind the text column on narrow screens */}
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background: isEn
              ? 'linear-gradient(to right, rgba(22,36,71,0.88) 0%, rgba(22,36,71,0.55) 55%, rgba(22,36,71,0.12) 100%)'
              : 'linear-gradient(to left, rgba(22,36,71,0.88) 0%, rgba(22,36,71,0.55) 55%, rgba(22,36,71,0.12) 100%)',
          }}
        />
      </div>
    );
  }

  // Footer placement — hand-painted watercolor corner sprays blended seamlessly onto pure white paper
  const art = FOOTER_ART[lang];
  const cornerFadeMask =
    'radial-gradient(ellipse 92% 92% at 15% 88%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.65) 76%, rgba(0,0,0,0) 100%)';

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
    >
      {/* Primary bottom-left botanical watercolor spray */}
      <img
        key={`footer-l-${art.src}`}
        src={art.src}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute left-0 bottom-0 w-[220px] sm:w-[300px] lg:w-[360px] h-auto object-contain mix-blend-multiply opacity-55 sm:opacity-75 transition-opacity duration-500"
        style={{
          WebkitMaskImage: cornerFadeMask,
          maskImage: cornerFadeMask,
        }}
      />

      {/* Subtle mirrored companion spray in top-right corner on medium+ screens */}
      <img
        key={`footer-r-${art.src}`}
        src={art.src}
        alt=""
        loading="lazy"
        decoding="async"
        className="hidden md:block absolute right-0 top-0 w-[190px] lg:w-[240px] h-auto object-contain mix-blend-multiply opacity-40 lg:opacity-55 transition-opacity duration-500"
        style={{
          transform: 'rotate(180deg)',
          WebkitMaskImage: cornerFadeMask,
          maskImage: cornerFadeMask,
        }}
      />
    </div>
  );
};
