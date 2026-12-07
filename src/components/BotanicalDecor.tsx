import React from 'react';
import type { LearningLang } from '../data/kanaData';
import { useLang } from '../lib/i18n';

interface BotanicalDecorProps {
  lang: LearningLang;
  /** 'hero' renders light translucent ink-wash flora for dark navy banners; 'footer' renders subtle corner accents on white paper */
  placement: 'hero' | 'footer';
}

/**
 * Reusable 5-notched Sakura (桜) blossom centered at (cx, cy).
 * Each petal features the signature cherry-blossom cleft at its outer tip.
 */
const SakuraFlower: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
  petalColor: string;
  petalOpacity?: number;
  centerColor: string;
  centerOpacity?: number;
}> = ({
  cx,
  cy,
  scale = 1,
  rotate = 0,
  petalColor,
  petalOpacity = 0.34,
  centerColor,
  centerOpacity = 0.55,
}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})`}>
    {[0, 72, 144, 216, 288].map((deg) => (
      <path
        key={deg}
        transform={`rotate(${deg})`}
        d="M 0 -2 C -4.6 -5.5 -6.2 -13.2 -2.4 -16.8 L 0 -14.2 L 2.4 -16.8 C 6.2 -13.2 4.6 -5.5 0 -2 Z"
        fill={petalColor}
        fillOpacity={petalOpacity}
      />
    ))}
    {/* Subtle stamen rays + center dot */}
    {[18, 90, 162, 234, 306].map((deg) => (
      <g key={deg} transform={`rotate(${deg})`}>
        <line
          x1="0"
          y1="-2.2"
          x2="0"
          y2="-6.5"
          stroke={centerColor}
          strokeOpacity={centerOpacity * 0.75}
          strokeWidth="0.7"
          strokeLinecap="round"
        />
        <circle cx="0" cy="-7" r="0.95" fill={centerColor} fillOpacity={centerOpacity} />
      </g>
    ))}
    <circle cx="0" cy="0" r="2.1" fill={centerColor} fillOpacity={centerOpacity * 0.85} />
  </g>
);

/**
 * Reusable 5-rounded-petal Plum Blossom (梅花 / Méihuā) centered at (cx, cy).
 * Distinguished from Sakura by perfectly round, un-notched overlapping petals and fine stamens.
 */
const PlumFlower: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
  petalColor: string;
  petalOpacity?: number;
  accentColor: string;
  accentOpacity?: number;
}> = ({
  cx,
  cy,
  scale = 1,
  rotate = 0,
  petalColor,
  petalOpacity = 0.34,
  accentColor,
  accentOpacity = 0.6,
}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})`}>
    {[0, 72, 144, 216, 288].map((deg) => (
      <circle
        key={deg}
        cx={Math.sin((deg * Math.PI) / 180) * 8.2}
        cy={-Math.cos((deg * Math.PI) / 180) * 8.2}
        r="6.2"
        fill={petalColor}
        fillOpacity={petalOpacity}
      />
    ))}
    {/* Fine calligraphic stamens */}
    {[0, 51, 102, 154, 205, 257, 308].map((deg) => (
      <g key={deg} transform={`rotate(${deg})`}>
        <line
          x1="0"
          y1="-1.8"
          x2="0"
          y2="-7.8"
          stroke={accentColor}
          strokeOpacity={accentOpacity * 0.7}
          strokeWidth="0.65"
          strokeLinecap="round"
        />
        <circle cx="0" cy="-8.2" r="0.95" fill={accentColor} fillOpacity={accentOpacity} />
      </g>
    ))}
    <circle cx="0" cy="0" r="2.2" fill={accentColor} fillOpacity={accentOpacity} />
  </g>
);

/**
 * Reusable Mugunghwa (무궁화 / Rose of Sharon) centered at (cx, cy).
 * Features 5 broad gently-waved hibiscus petals, signature deep crimson center eye (단심),
 * and a delicate central stamen column.
 */
const MugunghwaFlower: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
  petalColor: string;
  petalOpacity?: number;
  eyeColor: string;
  eyeOpacity?: number;
  stamenColor: string;
}> = ({
  cx,
  cy,
  scale = 1,
  rotate = 0,
  petalColor,
  petalOpacity = 0.3,
  eyeColor,
  eyeOpacity = 0.45,
  stamenColor,
}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})`}>
    {/* 5 broad hibiscus petals */}
    {[0, 72, 144, 216, 288].map((deg) => (
      <path
        key={deg}
        transform={`rotate(${deg})`}
        d="M 0 -1.5 C -6.5 -4.5 -10.5 -13.5 -6.2 -18.5 C -3.2 -21.2 3.2 -21.2 6.2 -18.5 C 10.5 -13.5 6.5 -4.5 0 -1.5 Z"
        fill={petalColor}
        fillOpacity={petalOpacity}
      />
    ))}
    {/* Signature deep crimson Dansim (단심) center eye + radiating veins */}
    {[0, 72, 144, 216, 288].map((deg) => (
      <g key={`eye-${deg}`} transform={`rotate(${deg})`}>
        <path
          d="M 0 -1 C -2.8 -3.5 -3.6 -7.2 0 -9.6 C 3.6 -7.2 2.8 -3.5 0 -1 Z"
          fill={eyeColor}
          fillOpacity={eyeOpacity}
        />
      </g>
    ))}
    <circle cx="0" cy="0" r="3.4" fill={eyeColor} fillOpacity={eyeOpacity * 1.1} />
    {/* Protruding hibiscus stamen column */}
    <path
      d="M 0 0 Q 2.2 -5.5 4.2 -10.5"
      fill="none"
      stroke={stamenColor}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeOpacity={0.7}
    />
    <circle cx="4.4" cy="-10.8" r="1.4" fill={stamenColor} fillOpacity={0.78} />
    <circle cx="2.5" cy="-7.6" r="0.9" fill={stamenColor} fillOpacity={0.65} />
    <circle cx="5.2" cy="-8.6" r="0.9" fill={stamenColor} fillOpacity={0.65} />
  </g>
);

/**
 * Simple 3-lobed Mugunghwa leaf silhouette.
 */
const MugunghwaLeaf: React.FC<{
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  color: string;
  opacity?: number;
}> = ({ x, y, rotate = 0, scale = 1, color, opacity = 0.16 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    <path
      d="M 0 0 C -5 -3 -9 -8 -7 -13 C -4 -12 -3 -11 -2 -14 C -1 -19 1 -19 2 -14 C 3 -11 4 -12 7 -13 C 9 -8 5 -3 0 0 Z"
      fill={color}
      fillOpacity={opacity}
    />
  </g>
);

/**
 * Calm, minimalist East Asian botanical illustrations for Hero banners & Footer.
 * - ja: Sakura (桜) tree branch & drifting petals
 * - zh: Plum Blossom (梅花) angular ink branch & buds
 * - ko: Mugunghwa (무궁화 / Rose of Sharon) blooms & leaves
 */
export const BotanicalDecor: React.FC<BotanicalDecorProps> = ({ lang, placement }) => {
  const { isEn } = useLang();
  const isDark = placement === 'hero';

  // Position on the quiet visual end opposite the text block (left in Arabic RTL, right in English LTR)
  const heroPosClass = isEn
    ? 'right-0 top-0 bottom-0 w-[230px] sm:w-[330px]'
    : 'left-0 top-0 bottom-0 w-[230px] sm:w-[330px]';
  const heroFlipStyle: React.CSSProperties = isEn ? {} : { transform: 'scaleX(-1)' };

  if (placement === 'hero') {
    return (
      <div
        aria-hidden="true"
        className={`absolute ${heroPosClass} pointer-events-none select-none overflow-hidden`}
        style={heroFlipStyle}
      >
        {lang === 'ja' && (
          <svg
            viewBox="0 0 340 220"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMaxYMin slice"
          >
            {/* Graceful arching Sakura tree bough from upper-right corner */}
            <path
              d="M 352 14 C 296 28 242 54 188 94 C 154 119 124 134 94 146"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.22"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M 278 40 C 258 68 244 98 226 124"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.18"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 218 74 C 194 64 170 60 144 62"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.16"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M 312 24 C 304 56 300 84 288 114"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.15"
              strokeWidth="1.9"
              strokeLinecap="round"
            />

            {/* Sakura blossoms */}
            <SakuraFlower cx={292} cy={46} scale={1.15} rotate={12} petalColor="#FAD4D8" petalOpacity={0.34} centerColor="#F5EFE6" />
            <SakuraFlower cx={246} cy={66} scale={0.92} rotate={-18} petalColor="#F5EFE6" petalOpacity={0.28} centerColor="#E0645C" />
            <SakuraFlower cx={226} cy={118} scale={1.0} rotate={28} petalColor="#FAD4D8" petalOpacity={0.3} centerColor="#F5EFE6" />
            <SakuraFlower cx={164} cy={64} scale={0.82} rotate={-10} petalColor="#FAD4D8" petalOpacity={0.27} centerColor="#E0645C" />
            <SakuraFlower cx={142} cy={126} scale={0.78} rotate={40} petalColor="#F5EFE6" petalOpacity={0.24} centerColor="#F5EFE6" />
            <SakuraFlower cx={288} cy={108} scale={0.72} rotate={-25} petalColor="#FAD4D8" petalOpacity={0.26} centerColor="#F5EFE6" />

            {/* Delicate falling sakura petals */}
            <path d="M 102 88 C 98 84 102 78 107 82 C 110 85 106 90 102 88 Z" fill="#FAD4D8" fillOpacity="0.28" />
            <path d="M 188 164 C 183 160 187 154 193 158 C 196 161 192 166 188 164 Z" fill="#FAD4D8" fillOpacity="0.24" />
            <path d="M 262 168 C 258 164 261 159 266 162 C 269 164 265 169 262 168 Z" fill="#F5EFE6" fillOpacity="0.2" />
            <path d="M 78 170 C 74 166 78 161 83 164 C 86 167 82 172 78 170 Z" fill="#FAD4D8" fillOpacity="0.2" />
          </svg>
        )}

        {lang === 'zh' && (
          <svg
            viewBox="0 0 340 220"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMaxYMin slice"
          >
            {/* Sculptural angular Sumi-e Plum Blossom (梅花) branch */}
            <path
              d="M 350 184 L 288 136 L 236 142 L 178 96 L 122 104"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.24"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 288 136 L 266 84 L 222 52"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.2"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 236 142 L 210 176"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.17"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M 178 96 L 166 56"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.17"
              strokeWidth="1.9"
              strokeLinecap="round"
            />

            {/* Rounded 5-petal Plum Blossoms */}
            <PlumFlower cx={270} cy={88} scale={1.08} rotate={15} petalColor="#E8746C" petalOpacity={0.34} accentColor="#F5EFE6" />
            <PlumFlower cx={224} cy={56} scale={0.86} rotate={-20} petalColor="#F5EFE6" petalOpacity={0.28} accentColor="#E8746C" />
            <PlumFlower cx={182} cy={100} scale={1.0} rotate={30} petalColor="#E8746C" petalOpacity={0.32} accentColor="#F5EFE6" />
            <PlumFlower cx={292} cy={138} scale={0.92} rotate={8} petalColor="#F5EFE6" petalOpacity={0.26} accentColor="#E8746C" />
            <PlumFlower cx={130} cy={104} scale={0.76} rotate={-12} petalColor="#E8746C" petalOpacity={0.28} accentColor="#F5EFE6" />

            {/* Classic unopened round plum buds tucked along the twigs */}
            <circle cx={246} cy={138} r="4.2" fill="#E8746C" fillOpacity="0.34" />
            <circle cx={210} cy={174} r="3.8" fill="#E8746C" fillOpacity="0.3" />
            <circle cx={166} cy={56} r="3.8" fill="#F5EFE6" fillOpacity="0.28" />
            <circle cx={312} cy={154} r="4.5" fill="#E8746C" fillOpacity="0.28" />
            <circle cx={106} cy={112} r="3.2" fill="#E8746C" fillOpacity="0.24" />
          </svg>
        )}

        {lang === 'ko' && (
          <svg
            viewBox="0 0 340 220"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMaxYMin slice"
          >
            {/* Slender graceful Mugunghwa (무궁화) stems */}
            <path
              d="M 346 212 C 306 168 276 120 246 66"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.21"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 284 142 C 242 132 198 134 156 150"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.18"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M 262 96 C 228 84 198 76 172 68"
              fill="none"
              stroke="#F5EFE6"
              strokeOpacity="0.16"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Characteristic 3-lobed Mugunghwa leaves */}
            <MugunghwaLeaf x={294} y={156} rotate={-48} scale={1.45} color="#F5EFE6" opacity={0.14} />
            <MugunghwaLeaf x={224} y={136} rotate={-115} scale={1.25} color="#F5EFE6" opacity={0.13} />
            <MugunghwaLeaf x={256} y={96} rotate={34} scale={1.15} color="#F5EFE6" opacity={0.12} />
            <MugunghwaLeaf x={198} y={78} rotate={-62} scale={1.1} color="#F5EFE6" opacity={0.12} />

            {/* Mugunghwa blooms with signature crimson Dansim center eye */}
            <MugunghwaFlower
              cx={264}
              cy={116}
              scale={1.18}
              rotate={-10}
              petalColor="#F4C2D7"
              petalOpacity={0.32}
              eyeColor="#D94A4A"
              eyeOpacity={0.44}
              stamenColor="#F5EFE6"
            />
            <MugunghwaFlower
              cx={178}
              cy={146}
              scale={0.96}
              rotate={18}
              petalColor="#F5EFE6"
              petalOpacity={0.28}
              eyeColor="#D94A4A"
              eyeOpacity={0.42}
              stamenColor="#F4C2D7"
            />
            <MugunghwaFlower
              cx={244}
              cy={62}
              scale={0.84}
              rotate={24}
              petalColor="#F4C2D7"
              petalOpacity={0.28}
              eyeColor="#D94A4A"
              eyeOpacity={0.4}
              stamenColor="#F5EFE6"
            />

            {/* Pointed hibiscus buds */}
            <path
              d="M 164 66 C 156 59 154 52 162 49 C 168 53 169 60 164 66 Z"
              fill="#F4C2D7"
              fillOpacity="0.28"
            />
            <path
              d="M 142 156 C 134 152 130 146 136 141 C 143 144 146 150 142 156 Z"
              fill="#F4C2D7"
              fillOpacity="0.24"
            />
          </svg>
        )}
      </div>
    );
  }

  // Footer placement — whisper-quiet decorative corner flora on light white paper
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
    >
      {/* Left corner botanical accent */}
      <div className="absolute left-0 bottom-0 w-[180px] sm:w-[230px] h-[120px] sm:h-[145px] opacity-90">
        {lang === 'ja' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" preserveAspectRatio="xMinYMax meet">
            <path
              d="M -8 144 C 36 122 76 108 124 102 C 150 99 172 102 194 110"
              fill="none"
              stroke={isDark ? '#F5EFE6' : '#162447'}
              strokeOpacity="0.14"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 68 112 C 88 92 106 80 128 74"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.12"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <SakuraFlower cx={52} cy={118} scale={0.95} rotate={-14} petalColor="#D96B78" petalOpacity={0.22} centerColor="#C83E37" centerOpacity={0.35} />
            <SakuraFlower cx={116} cy={82} scale={0.78} rotate={22} petalColor="#D96B78" petalOpacity={0.2} centerColor="#C83E37" centerOpacity={0.3} />
            <SakuraFlower cx={158} cy={104} scale={0.68} rotate={-26} petalColor="#E598A3" petalOpacity={0.24} centerColor="#C83E37" centerOpacity={0.28} />
            <path d="M 196 86 C 192 83 195 78 200 81 C 202 83 199 87 196 86 Z" fill="#D96B78" fillOpacity="0.22" />
            <path d="M 142 62 C 138 59 141 55 145 57 C 147 59 145 63 142 62 Z" fill="#D96B78" fillOpacity="0.18" />
          </svg>
        )}

        {lang === 'zh' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" preserveAspectRatio="xMinYMax meet">
            <path
              d="M -6 142 L 48 112 L 92 118 L 146 88 L 188 94"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.15"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 48 112 L 74 78 L 106 64"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.12"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <PlumFlower cx={78} cy={78} scale={0.88} rotate={10} petalColor="#C83E37" petalOpacity={0.2} accentColor="#162447" accentOpacity={0.28} />
            <PlumFlower cx={136} cy={94} scale={0.78} rotate={-18} petalColor="#C83E37" petalOpacity={0.18} accentColor="#162447" accentOpacity={0.26} />
            <PlumFlower cx={44} cy={116} scale={0.72} rotate={24} petalColor="#D96B65" petalOpacity={0.2} accentColor="#162447" accentOpacity={0.24} />
            <circle cx={106} cy={64} r="3.2" fill="#C83E37" fillOpacity="0.22" />
            <circle cx={178} cy={92} r="3.4" fill="#C83E37" fillOpacity="0.2" />
            <circle cx={96} cy={118} r="2.8" fill="#C83E37" fillOpacity="0.18" />
          </svg>
        )}

        {lang === 'ko' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" preserveAspectRatio="xMinYMax meet">
            <path
              d="M -6 144 C 36 124 72 104 114 82"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.14"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M 52 114 C 92 112 132 118 172 130"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.12"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <MugunghwaLeaf x={36} y={124} rotate={-32} scale={1.05} color="#162447" opacity={0.1} />
            <MugunghwaLeaf x={92} y={114} rotate={38} scale={0.95} color="#162447" opacity={0.09} />
            <MugunghwaFlower
              cx={72}
              cy={102}
              scale={0.92}
              rotate={-12}
              petalColor="#D178A2"
              petalOpacity={0.22}
              eyeColor="#C83E37"
              eyeOpacity={0.3}
              stamenColor="#162447"
            />
            <MugunghwaFlower
              cx={146}
              cy={120}
              scale={0.72}
              rotate={16}
              petalColor="#D178A2"
              petalOpacity={0.2}
              eyeColor="#C83E37"
              eyeOpacity={0.28}
              stamenColor="#162447"
            />
            <path d="M 118 78 C 122 72 128 72 128 78 C 125 82 121 82 118 78 Z" fill="#D178A2" fillOpacity="0.22" />
          </svg>
        )}
      </div>

      {/* Subtle mirrored right-corner companion sprig on wider screens */}
      <div
        className="hidden md:block absolute right-0 top-0 w-[160px] h-[110px] opacity-75"
        style={{ transform: 'scaleX(-1) scaleY(-1)' }}
      >
        {lang === 'ja' && (
          <svg viewBox="0 0 180 120" className="w-full h-full" preserveAspectRatio="xMinYMax meet">
            <path
              d="M -6 114 C 34 94 74 82 124 84"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.12"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <SakuraFlower cx={56} cy={92} scale={0.74} rotate={18} petalColor="#D96B78" petalOpacity={0.2} centerColor="#C83E37" centerOpacity={0.3} />
            <SakuraFlower cx={108} cy={84} scale={0.58} rotate={-22} petalColor="#E598A3" petalOpacity={0.2} centerColor="#C83E37" centerOpacity={0.26} />
          </svg>
        )}
        {lang === 'zh' && (
          <svg viewBox="0 0 180 120" className="w-full h-full" preserveAspectRatio="xMinYMax meet">
            <path
              d="M -6 114 L 46 88 L 96 92 L 132 72"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.13"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <PlumFlower cx={56} cy={86} scale={0.72} rotate={-14} petalColor="#C83E37" petalOpacity={0.18} accentColor="#162447" accentOpacity={0.24} />
            <circle cx={126} cy={74} r="3" fill="#C83E37" fillOpacity="0.2" />
            <circle cx={96} cy={92} r="2.8" fill="#C83E37" fillOpacity="0.18" />
          </svg>
        )}
        {lang === 'ko' && (
          <svg viewBox="0 0 180 120" className="w-full h-full" preserveAspectRatio="xMinYMax meet">
            <path
              d="M -6 114 C 38 96 76 84 118 76"
              fill="none"
              stroke="#162447"
              strokeOpacity="0.12"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <MugunghwaLeaf x={44} y={96} rotate={-28} scale={0.85} color="#162447" opacity={0.09} />
            <MugunghwaFlower
              cx={82}
              cy={84}
              scale={0.72}
              rotate={14}
              petalColor="#D178A2"
              petalOpacity={0.2}
              eyeColor="#C83E37"
              eyeOpacity={0.26}
              stamenColor="#162447"
            />
          </svg>
        )}
      </div>
    </div>
  );
};
