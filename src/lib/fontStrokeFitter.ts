import type { StrokePoint } from '../data/kanaData';

interface InkBitmap {
  size: number;
  alpha: Uint8Array;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const inkBitmapCache = new Map<string, InkBitmap | null>();
const fittedStrokesCache = new Map<string, StrokePoint[][]>();

/**
 * Renders `char` in `fontFamily` on an offscreen 100×100 canvas matching the SVG ghost
 * `<text>` placement, returning both its exact ink bounding box and alpha grid.
 */
function renderFontInkBitmap(
  char: string,
  fontFamily: string,
  fontSize: number,
  yPos: number
): InkBitmap | null {
  if (typeof document === 'undefined') return null;

  const cacheKey = `${char}|${fontFamily}|${fontSize}|${yPos}`;
  if (inkBitmapCache.has(cacheKey)) {
    return inkBitmapCache.get(cacheKey) ?? null;
  }

  const size = 100;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  ctx.fillText(char, 50, yPos);

  const img = ctx.getImageData(0, 0, size, size).data;
  const alpha = new Uint8Array(size * size);
  let minX = size;
  let maxX = -1;
  let minY = size;
  let maxY = -1;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const a = img[(y * size + x) * 4 + 3];
      alpha[y * size + x] = a;
      if (a > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    inkBitmapCache.set(cacheKey, null);
    return null;
  }

  const bitmap: InkBitmap = { size, alpha, minX, maxX, minY, maxY };
  inkBitmapCache.set(cacheKey, bitmap);
  return bitmap;
}

export function clearFontInkBoxCache(): void {
  inkBitmapCache.clear();
  fittedStrokesCache.clear();
}

/**
 * Gently attracts each stroke centerline onto the local ink ridge of the rendered font bitmap.
 * Movement is decomposed along the stroke's local normal vs tangent so strokes slide laterally
 * onto the exact center of each font's ink bars/curves without ever shrinking endpoints or
 * jumping across neighboring strokes.
 */
function snapStrokeToInkRidge(stroke: StrokePoint[], bmp: InkBitmap): StrokePoint[] {
  const n = stroke.length;
  if (n < 2) return stroke;

  const { size, alpha } = bmp;
  const radius = 5;
  const twoSigmaSq = 2 * 2.4 * 2.4;

  const snapped: StrokePoint[] = stroke.map(([px, py], idx) => {
    const cx0 = Math.round(px);
    const cy0 = Math.round(py);

    let wSum = 0;
    let wxSum = 0;
    let wySum = 0;

    const yMin = Math.max(0, cy0 - radius);
    const yMax = Math.min(size - 1, cy0 + radius);
    const xMin = Math.max(0, cx0 - radius);
    const xMax = Math.min(size - 1, cx0 + radius);

    for (let iy = yMin; iy <= yMax; iy++) {
      const dy = iy - py;
      const rowOffset = iy * size;
      for (let ix = xMin; ix <= xMax; ix++) {
        const a = alpha[rowOffset + ix];
        if (a <= 20) continue;
        const dx = ix - px;
        const d2 = dx * dx + dy * dy;
        if (d2 > radius * radius) continue;
        const w = (a / 255) * Math.exp(-d2 / twoSigmaSq);
        wSum += w;
        wxSum += ix * w;
        wySum += iy * w;
      }
    }

    // Require sufficient nearby ink so blank gaps don't pull points erroneously
    if (wSum < 0.85) return [px, py];

    const inkX = wxSum / wSum;
    const inkY = wySum / wSum;
    const sx = inkX - px;
    const sy = inkY - py;

    // Local tangent & normal vectors
    const prev = stroke[Math.max(0, idx - 1)];
    const next = stroke[Math.min(n - 1, idx + 1)];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tLen = Math.hypot(tx, ty);

    let moveX: number;
    let moveY: number;
    const isEndpoint = idx === 0 || idx === n - 1;

    if (tLen > 0.01) {
      tx /= tLen;
      ty /= tLen;
      const nx = -ty;
      const ny = tx;

      const perp = sx * nx + sy * ny;
      const tang = sx * tx + sy * ty;

      // Stronger lateral centering onto the ink ridge; conservative tangential adjustment
      const perpFactor = isEndpoint ? 0.65 : 0.8;
      const tangFactor = isEndpoint ? 0.14 : 0.24;

      moveX = nx * perp * perpFactor + tx * tang * tangFactor;
      moveY = ny * perp * perpFactor + ty * tang * tangFactor;
    } else {
      moveX = sx * 0.55;
      moveY = sy * 0.55;
    }

    const maxShift = isEndpoint ? 3.2 : 4.0;
    const mag = Math.hypot(moveX, moveY);
    if (mag > maxShift) {
      const clamp = maxShift / mag;
      moveX *= clamp;
      moveY *= clamp;
    }

    return [px + moveX, py + moveY];
  });

  // 1 light smoothing pass on interior points to keep curves fluid and free of pixel quantization jitter
  if (n >= 3) {
    const smoothed: StrokePoint[] = [snapped[0]];
    for (let i = 1; i < n - 1; i++) {
      const x = snapped[i - 1][0] * 0.18 + snapped[i][0] * 0.64 + snapped[i + 1][0] * 0.18;
      const y = snapped[i - 1][1] * 0.18 + snapped[i][1] * 0.64 + snapped[i + 1][1] * 0.18;
      smoothed.push([x, y]);
    }
    smoothed.push(snapped[n - 1]);
    return smoothed.map(([x, y]): StrokePoint => [
      Math.round(x * 10) / 10,
      Math.round(y * 10) / 10,
    ]);
  }

  return snapped.map(([x, y]): StrokePoint => [
    Math.round(x * 10) / 10,
    Math.round(y * 10) / 10,
  ]);
}

/**
 * Fits normalized textbook stroke centerlines onto the exact rendered ink glyph
 * of the currently selected font (`Klee One`, `Noto Serif JP`, `Zen Maru Gothic`, etc.)
 * via a 2-stage pipeline:
 *  1. Global ink bounding-box fit (scale & centering per font glyph)
 *  2. Local ink-ridge centerline snapping (aligns each bar/curve to that font's actual ink)
 */
export function fitStrokesToFontGlyph(opts: {
  char: string;
  fontFamily: string;
  fontSize: number;
  yPos: number;
  strokes: StrokePoint[][];
}): StrokePoint[][] {
  const { char, fontFamily, fontSize, yPos, strokes } = opts;
  if (strokes.length === 0) return strokes;

  const resultKey = `${char}|${fontFamily}|${fontSize}|${yPos}|${strokes.length}`;
  const cached = fittedStrokesCache.get(resultKey);
  if (cached) return cached;

  const bmp = renderFontInkBitmap(char, fontFamily, fontSize, yPos);
  if (!bmp) return strokes;

  let sMinX = 100;
  let sMaxX = 0;
  let sMinY = 100;
  let sMaxY = 0;
  for (const st of strokes) {
    for (const [x, y] of st) {
      if (x < sMinX) sMinX = x;
      if (x > sMaxX) sMaxX = x;
      if (y < sMinY) sMinY = y;
      if (y > sMaxY) sMaxY = y;
    }
  }

  const sW = sMaxX - sMinX;
  const sH = sMaxY - sMinY;
  const sCx = (sMinX + sMaxX) / 2;
  const sCy = (sMinY + sMaxY) / 2;

  // Inset ink box slightly (~3.2 units) so stroke centerlines sit cleanly inside the font's stroke body
  const inkW = Math.max(4, bmp.maxX - bmp.minX - 6.4);
  const inkH = Math.max(4, bmp.maxY - bmp.minY - 6.4);
  const inkCx = (bmp.minX + bmp.maxX) / 2;
  const inkCy = (bmp.minY + bmp.maxY) / 2;

  const rawScaleX = sW >= 12 ? inkW / sW : 1;
  const rawScaleY = sH >= 12 ? inkH / sH : 1;
  const scaleX = Math.max(0.76, Math.min(1.32, rawScaleX));
  const scaleY = Math.max(0.76, Math.min(1.32, rawScaleY));

  const boxFitted: StrokePoint[][] = strokes.map((st) =>
    st.map(([x, y]): StrokePoint => [
      (x - sCx) * scaleX + inkCx,
      (y - sCy) * scaleY + inkCy,
    ])
  );

  const ridgeFitted = boxFitted.map((st) => snapStrokeToInkRidge(st, bmp));
  fittedStrokesCache.set(resultKey, ridgeFitted);
  return ridgeFitted;
}
