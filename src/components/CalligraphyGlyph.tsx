import React, { useMemo } from 'react';
import { getStroke } from 'perfect-freehand';
import type { KanaChar, StrokePoint } from '../data/kanaData';
import type { CalligraphyFontId } from '../lib/calligraphyFont';
import { resamplePolyline, sampleSmoothStroke } from '../lib/strokeEvaluator';

function getSvgPathFromStroke(stroke: number[][]): string {
  if (!stroke.length) return '';
  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...stroke[0], 'Q']
  );
  d.push('Z');
  return d.join(' ');
}

function isClosedLoopStroke(pts: StrokePoint[]): boolean {
  if (pts.length < 5) return false;
  const first = pts[0];
  const last = pts[pts.length - 1];
  return Math.hypot(first[0] - last[0], first[1] - last[1]) < 4;
}

function buildCalligraphicPaths(kana: KanaChar, styleId: CalligraphyFontId): string[] {
  const total = kana.strokes.length;
  const densityScale = total >= 8 ? 0.74 : total >= 5 ? 0.86 : 1.0;
  const markStartIdx =
    kana.variant === 'dakuten'
      ? total - 2
      : kana.variant === 'handakuten'
        ? total - 1
        : total;

  return kana.strokes.map((rawStroke, idx) => {
    const isMark = idx >= markStartIdx;
    const closed = isClosedLoopStroke(rawStroke);
    const smooth = sampleSmoothStroke(rawStroke, 8);
    const resampled = resamplePolyline(smooth, closed ? 32 : 28);

    const baseSize =
      styleId === 'brush'
        ? 9.8
        : styleId === 'serif'
          ? 8.0
          : styleId === 'modern'
            ? 6.4
            : 7.5;

    let strokeSize = baseSize * densityScale;
    if (isMark) {
      strokeSize = kana.variant === 'handakuten' ? 3.8 : 4.8;
    }

    const inputPoints = resampled.map(([x, y], i) => {
      const t = resampled.length > 1 ? i / (resampled.length - 1) : 0.5;
      let p = 0.62;

      if (closed) {
        // Smooth even ring for circles (゜, ㅇ, ㅎ)
        p = styleId === 'brush' ? 0.68 + 0.14 * Math.sin(t * Math.PI * 2) : 0.64;
      } else if (styleId === 'brush') {
        // Sumi-e Shodō brush: rich ink press at entry, expressive modulation, sweeping harai tail
        if (t < 0.14) p = 0.92 - (0.14 - t) * 1.1;
        else if (t < 0.72) p = 0.54 + 0.12 * Math.cos((t - 0.14) * Math.PI * 1.6);
        else p = Math.max(0.08, 0.56 * (1 - (t - 0.72) / 0.3));
      } else if (styleId === 'serif') {
        // Editorial Mincho feel: crisp accented start & end, slender refined waist
        if (t < 0.16) p = 0.88 - t * 1.5;
        else if (t > 0.84) p = 0.44 + (t - 0.84) * 2.1;
        else p = 0.44;
      } else if (styleId === 'modern') {
        // Clean uniform rounded monoline
        p = 0.64;
      } else {
        // Textbook Kyōkasho: steady natural handwritten pen with gentle exit taper
        if (t < 0.12) p = 0.74;
        else if (t < 0.8) p = 0.64;
        else p = Math.max(0.24, 0.64 - ((t - 0.8) / 0.2) * 0.4);
      }

      return [x, y, p];
    });

    const outline = getStroke(inputPoints, {
      size: strokeSize,
      thinning:
        styleId === 'brush'
          ? 0.76
          : styleId === 'serif'
            ? 0.62
            : styleId === 'modern'
              ? 0.04
              : 0.42,
      smoothing: styleId === 'serif' ? 0.5 : 0.72,
      streamline: styleId === 'serif' ? 0.35 : 0.5,
      simulatePressure: false,
      last: true,
      start: {
        cap: styleId !== 'serif',
        taper: closed ? 0 : styleId === 'brush' ? 2 : styleId === 'textbook' ? 2.5 : 0,
      },
      end: {
        cap: styleId !== 'serif',
        taper: closed ? 0 : styleId === 'brush' ? 14 : styleId === 'textbook' ? 6 : 0,
      },
    });

    return getSvgPathFromStroke(outline);
  });
}

interface CalligraphyGlyphPathsProps {
  kana: KanaChar;
  styleId: CalligraphyFontId;
  fill?: string;
  opacity?: number;
}

/**
 * Renders the calligraphic strokes directly inside an existing `viewBox="0 0 100 100"` SVG
 * so the ghost guide matches the numbered stroke-order steps 100% in both shape and count.
 */
export const CalligraphyGlyphPaths: React.FC<CalligraphyGlyphPathsProps> = ({
  kana,
  styleId,
  fill = '#162447',
  opacity = 1,
}) => {
  const paths = useMemo(() => buildCalligraphicPaths(kana, styleId), [kana, styleId]);

  return (
    <g opacity={opacity} fill={fill}>
      {paths.map((d, idx) => (d ? <path key={`cg-${idx}`} d={d} /> : null))}
    </g>
  );
};

interface CalligraphyGlyphProps {
  kana: KanaChar;
  styleId: CalligraphyFontId;
  className?: string;
  color?: string;
}

/**
 * Standalone SVG glyph rendered from the exact stroke-order paths in the selected calligraphy style.
 * Matches the canvas ghost guide 1:1 in both visual style and exact stroke structure.
 */
export const CalligraphyGlyph: React.FC<CalligraphyGlyphProps> = ({
  kana,
  styleId,
  className = 'w-16 h-16',
  color = 'currentColor',
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-label={kana.char}
      role="img"
    >
      <CalligraphyGlyphPaths kana={kana} styleId={styleId} fill={color} opacity={1} />
    </svg>
  );
};
