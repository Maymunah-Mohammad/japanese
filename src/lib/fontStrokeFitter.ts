import type { StrokePoint } from '../data/kanaData';

const GRID = 200; // 2px per 0..100 coordinate unit for crisp sub-unit precision
const SCALE = GRID / 100;

interface GlyphField {
  size: number;
  alpha: Uint8Array;
  /** Signed smooth ridge potential: negative outside ink (-outDist), positive inside ink (+inDist) */
  potential: Float32Array;
  inDist: Float32Array;
  outDist: Float32Array;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const glyphFieldCache = new Map<string, GlyphField | null>();
const fittedStrokesCache = new Map<string, StrokePoint[][]>();

/**
 * Fast 2-pass Euclidean-approximated Chamfer distance transform (3-4 metric / 3).
 * Computes distance (in grid pixels) from every cell where `isZero[i] === false`
 * to the nearest cell where `isZero[i] === true`.
 */
function computeDistanceField(size: number, isZero: Uint8Array): Float32Array {
  const n = size * size;
  const INF = 1e6;
  const dist = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dist[i] = isZero[i] ? 0 : INF;
  }

  const ORTH = 1.0;
  const DIAG = 1.41421356;

  // Forward pass (top-left -> bottom-right)
  for (let y = 0; y < size; y++) {
    const row = y * size;
    const prevRow = (y - 1) * size;
    for (let x = 0; x < size; x++) {
      let d = dist[row + x];
      if (d === 0) continue;
      if (x > 0) {
        const c = dist[row + x - 1] + ORTH;
        if (c < d) d = c;
      }
      if (y > 0) {
        const c = dist[prevRow + x] + ORTH;
        if (c < d) d = c;
        if (x > 0) {
          const cd = dist[prevRow + x - 1] + DIAG;
          if (cd < d) d = cd;
        }
        if (x + 1 < size) {
          const cd = dist[prevRow + x + 1] + DIAG;
          if (cd < d) d = cd;
        }
      }
      dist[row + x] = d;
    }
  }

  // Backward pass (bottom-right -> top-left)
  for (let y = size - 1; y >= 0; y--) {
    const row = y * size;
    const nextRow = (y + 1) * size;
    for (let x = size - 1; x >= 0; x--) {
      let d = dist[row + x];
      if (d === 0) continue;
      if (x + 1 < size) {
        const c = dist[row + x + 1] + ORTH;
        if (c < d) d = c;
      }
      if (y + 1 < size) {
        const c = dist[nextRow + x] + ORTH;
        if (c < d) d = c;
        if (x + 1 < size) {
          const cd = dist[nextRow + x + 1] + DIAG;
          if (cd < d) d = cd;
        }
        if (x > 0) {
          const cd = dist[nextRow + x - 1] + DIAG;
          if (cd < d) d = cd;
        }
      }
      dist[row + x] = d;
    }
  }

  return dist;
}

/**
 * Renders `char` in `fontFamily` on an offscreen 200×200 canvas using the EXACT same
 * Canvas 2D text positioning (`textAlign='center'`, `textBaseline='middle'`, `fontSize`, `yPos`)
 * as the visible ghost canvas in `WritingCanvas.tsx`, and builds its medial-axis ridge field.
 */
function buildGlyphField(
  char: string,
  fontFamily: string,
  fontSize: number,
  yPos: number
): GlyphField | null {
  if (typeof document === 'undefined') return null;

  const cacheKey = `${char}|${fontFamily}|${fontSize}|${yPos}`;
  if (glyphFieldCache.has(cacheKey)) {
    return glyphFieldCache.get(cacheKey) ?? null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = GRID;
  canvas.height = GRID;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, GRID, GRID);
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${fontSize * SCALE}px ${fontFamily}`;
  ctx.fillText(char, 50 * SCALE, yPos * SCALE);

  const img = ctx.getImageData(0, 0, GRID, GRID).data;
  const n = GRID * GRID;
  const alpha = new Uint8Array(n);
  const inkMask = new Uint8Array(n);
  const bgMask = new Uint8Array(n);

  let minX = GRID;
  let maxX = -1;
  let minY = GRID;
  let maxY = -1;

  for (let y = 0; y < GRID; y++) {
    const row = y * GRID;
    for (let x = 0; x < GRID; x++) {
      const a = img[(row + x) * 4 + 3];
      alpha[row + x] = a;
      if (a > 64) {
        inkMask[row + x] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      } else {
        bgMask[row + x] = 1;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    glyphFieldCache.set(cacheKey, null);
    return null;
  }

  // Distance inside ink to nearest edge (peaks right on the stroke's exact medial axis / skeleton)
  const inDist = computeDistanceField(GRID, bgMask);
  // Distance outside ink to nearest ink pixel
  const outDist = computeDistanceField(GRID, inkMask);

  // Build smooth signed ridge potential (boost inside ink so medial axis crest is prominent)
  const rawPot = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (inkMask[i]) {
      // Softly enhance crest + alpha anti-aliasing continuity
      rawPot[i] = inDist[i] * 1.45 + (alpha[i] / 255) * 0.6;
    } else {
      rawPot[i] = -outDist[i];
    }
  }

  // 1-pass 3×3 Gaussian blur for silky-smooth sub-pixel gradients
  const potential = new Float32Array(n);
  for (let y = 1; y < GRID - 1; y++) {
    const r0 = (y - 1) * GRID;
    const r1 = y * GRID;
    const r2 = (y + 1) * GRID;
    for (let x = 1; x < GRID - 1; x++) {
      potential[r1 + x] =
        (rawPot[r0 + x - 1] +
          2 * rawPot[r0 + x] +
          rawPot[r0 + x + 1] +
          2 * rawPot[r1 + x - 1] +
          4 * rawPot[r1 + x] +
          2 * rawPot[r1 + x + 1] +
          rawPot[r2 + x - 1] +
          2 * rawPot[r2 + x] +
          rawPot[r2 + x + 1]) /
        16;
    }
  }

  const field: GlyphField = {
    size: GRID,
    alpha,
    potential,
    inDist,
    outDist,
    minX: minX / SCALE,
    maxX: maxX / SCALE,
    minY: minY / SCALE,
    maxY: maxY / SCALE,
  };
  glyphFieldCache.set(cacheKey, field);
  return field;
}

export function clearFontInkBoxCache(): void {
  glyphFieldCache.clear();
  fittedStrokesCache.clear();
}

/** Bilinear sample of a Float32Array grid at 0..100 canvas coordinates */
function sampleGrid(arr: Float32Array, size: number, x100: number, y100: number): number {
  const gx = Math.max(1, Math.min(size - 2.001, x100 * SCALE));
  const gy = Math.max(1, Math.min(size - 2.001, y100 * SCALE));
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const r0 = y0 * size;
  const r1 = (y0 + 1) * size;
  const top = arr[r0 + x0] * (1 - fx) + arr[r0 + x0 + 1] * fx;
  const bot = arr[r1 + x0] * (1 - fx) + arr[r1 + x0 + 1] * fx;
  return top * (1 - fy) + bot * fy;
}

function strokeArcLength(pts: StrokePoint[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

/**
 * Resamples a stroke into evenly spaced points while preserving sharp corners
 * (vertices where turning angle > 36°).
 */
function resamplePreservingCorners(pts: StrokePoint[]): {
  points: StrokePoint[];
  corners: boolean[];
} {
  if (pts.length <= 2) {
    if (pts.length < 2) return { points: pts, corners: pts.map(() => false) };
    const d = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    const steps = Math.max(4, Math.min(20, Math.round(d / 3.0)));
    const out: StrokePoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      out.push([
        pts[0][0] + (pts[1][0] - pts[0][0]) * t,
        pts[0][1] + (pts[1][1] - pts[0][1]) * t,
      ]);
    }
    return { points: out, corners: out.map(() => false) };
  }

  // Identify sharp corner indices in original polyline
  const cornerIdx = new Set<number>([0, pts.length - 1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const v1x = pts[i][0] - pts[i - 1][0];
    const v1y = pts[i][1] - pts[i - 1][1];
    const v2x = pts[i + 1][0] - pts[i][0];
    const v2y = pts[i + 1][1] - pts[i][1];
    const l1 = Math.hypot(v1x, v1y);
    const l2 = Math.hypot(v2x, v2y);
    if (l1 > 1.2 && l2 > 1.2) {
      const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
      const angleDeg = (Math.acos(cos) * 180) / Math.PI;
      if (angleDeg > 36) {
        cornerIdx.add(i);
      }
    }
  }

  const breaks = Array.from(cornerIdx).sort((a, b) => a - b);
  const outPoints: StrokePoint[] = [];
  const outCorners: boolean[] = [];

  for (let b = 0; b < breaks.length - 1; b++) {
    const seg = pts.slice(breaks[b], breaks[b + 1] + 1);
    const segLen = strokeArcLength(seg);
    const numSteps = Math.max(2, Math.min(24, Math.round(segLen / 3.0)));

    // Cumulative arc lengths along this sub-segment
    const cum: number[] = [0];
    for (let i = 1; i < seg.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(seg[i][0] - seg[i - 1][0], seg[i][1] - seg[i - 1][1]));
    }

    const startStep = b === 0 ? 0 : 1;
    for (let s = startStep; s <= numSteps; s++) {
      const target = (s / numSteps) * segLen;
      let k = 0;
      while (k < cum.length - 2 && cum[k + 1] < target) k++;
      const span = Math.max(1e-5, cum[k + 1] - cum[k]);
      const t = Math.max(0, Math.min(1, (target - cum[k]) / span));
      outPoints.push([
        seg[k][0] + (seg[k + 1][0] - seg[k][0]) * t,
        seg[k][1] + (seg[k + 1][1] - seg[k][1]) * t,
      ]);
      const isCorner = (s === 0 && b > 0) || (s === numSteps && b + 1 < breaks.length - 1);
      outCorners.push(isCorner);
    }
  }

  return { points: outPoints, corners: outCorners };
}

/**
 * Registers a single stroke polyline onto the exact medial-axis ridge of the rendered font glyph:
 *  Stage A: Coarse rigid shift to land the stroke squarely in its corresponding ink channel
 *  Stage B: Multi-iteration active-contour (snake) medial-axis climbing with corner preservation
 *  Stage C: Endpoint tip locking so start/end points sit cleanly inside the font's actual stroke ends
 */
function registerStrokeOnGlyph(stroke: StrokePoint[], field: GlyphField): StrokePoint[] {
  const origLen = strokeArcLength(stroke);
  const isClosedLoop =
    origLen > 14 &&
    Math.hypot(
      stroke[stroke.length - 1][0] - stroke[0][0],
      stroke[stroke.length - 1][1] - stroke[0][1]
    ) < 9;
  const isTinyDot = origLen < 9.5;

  const { points: initPts, corners } = resamplePreservingCorners(stroke);
  const n = initPts.length;
  if (n < 2) return stroke;

  const { potential, inDist, outDist, size } = field;

  // --- Stage A: Coarse rigid translation search ---
  const searchRange = isTinyDot ? 5.0 : 6.0;
  const step = 1.5;
  let bestDx = 0;
  let bestDy = 0;
  let bestScore = -Infinity;

  for (let dy = -searchRange; dy <= searchRange + 0.01; dy += step) {
    for (let dx = -searchRange; dx <= searchRange + 0.01; dx += step) {
      let score = 0;
      for (let i = 0; i < n; i++) {
        score += sampleGrid(potential, size, initPts[i][0] + dx, initPts[i][1] + dy);
      }
      // Mild quadratic prior prevents jumping across white valleys onto neighboring parallel strokes
      const avgPot = score / n;
      const penalty = 0.065 * (dx * dx + dy * dy);
      const total = avgPot - penalty;
      if (total > bestScore) {
        bestScore = total;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  let pts: StrokePoint[] = initPts.map(([x, y]) => [x + bestDx, y + bestDy]);
  const anchorPts: StrokePoint[] = pts.map(([x, y]) => [x, y]);
  const maxDriftFromAnchor = isClosedLoop ? 4.5 : 10.0;

  // For tiny dots (dakuten / short ticks), rigid translation + light refinement is ideal
  if (isTinyDot) {
    const refined: StrokePoint[] = pts.map(([px, py]) => {
      let x = px;
      let y = py;
      for (let iter = 0; iter < 5; iter++) {
        const gx =
          (sampleGrid(potential, size, x + 0.6, y) - sampleGrid(potential, size, x - 0.6, y)) / 1.2;
        const gy =
          (sampleGrid(potential, size, x, y + 0.6) - sampleGrid(potential, size, x, y - 0.6)) / 1.2;
        const gLen = Math.hypot(gx, gy);
        if (gLen < 0.05) break;
        const s = Math.min(0.6, gLen * 0.35);
        x += (gx / gLen) * s;
        y += (gy / gLen) * s;
      }
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    return refined;
  }

  // --- Stage B: Active-contour medial-axis ridge climbing ---
  const ITERATIONS = 16;
  const eps = 0.65;

  for (let iter = 0; iter < ITERATIONS; iter++) {
    const nextPts: StrokePoint[] = new Array(n);
    const stepGain = iter < 8 ? 0.9 : 0.55;

    for (let i = 0; i < n; i++) {
      const [px, py] = pts[i];
      const gx =
        (sampleGrid(potential, size, px + eps, py) - sampleGrid(potential, size, px - eps, py)) /
        (2 * eps);
      const gy =
        (sampleGrid(potential, size, px, py + eps) - sampleGrid(potential, size, px, py - eps)) /
        (2 * eps);

      const outside = sampleGrid(outDist, size, px, py) > 0.3;

      // Local tangent & normal
      const prev = pts[i === 0 ? (isClosedLoop ? n - 2 : 0) : i - 1];
      const next = pts[i === n - 1 ? (isClosedLoop ? 1 : n - 1) : i + 1];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      const tLen = Math.hypot(tx, ty);

      let dx = 0;
      let dy = 0;

      const gLen = Math.hypot(gx, gy);
      if (gLen > 0.04) {
        const cap = outside ? 1.45 : 0.85;
        const mag = Math.min(cap, gLen * stepGain);
        const ux = (gx / gLen) * mag;
        const uy = (gy / gLen) * mag;

        if (tLen > 0.01 && !corners[i]) {
          tx /= tLen;
          ty /= tLen;
          const nx = -ty;
          const ny = tx;
          const perp = ux * nx + uy * ny;
          const tang = ux * tx + uy * ty;
          const isEnd = !isClosedLoop && (i === 0 || i === n - 1);
          // Full lateral centering onto the ink ridge; strong tangential pull only if outside ink
          const tangWeight = outside ? 0.72 : isEnd ? 0.12 : 0.08;
          dx = nx * perp + tx * tang * tangWeight;
          dy = ny * perp + ty * tang * tangWeight;
        } else {
          // Corner vertex or degenerate tangent: allow full 2D climb into the corner's exact ink peak
          dx = ux * 0.9;
          dy = uy * 0.9;
        }
      }

      let nxPt = px + dx;
      let nyPt = py + dy;
      const adx = nxPt - anchorPts[i][0];
      const ady = nyPt - anchorPts[i][1];
      const aDist = Math.hypot(adx, ady);
      if (aDist > maxDriftFromAnchor) {
        const k = maxDriftFromAnchor / aDist;
        nxPt = anchorPts[i][0] + adx * k;
        nyPt = anchorPts[i][1] + ady * k;
      }
      nextPts[i] = [nxPt, nyPt];
    }

    // Elastic smoothing pass (preserves endpoints & sharp corners)
    const smoothed: StrokePoint[] = new Array(n);
    for (let i = 0; i < n; i++) {
      if (!isClosedLoop && (i === 0 || i === n - 1)) {
        smoothed[i] = nextPts[i];
        continue;
      }
      const prev = nextPts[i === 0 ? n - 2 : i - 1];
      const curr = nextPts[i];
      const next = nextPts[i === n - 1 ? 1 : i + 1];
      const w = corners[i] ? 0.04 : 0.24;
      smoothed[i] = [
        curr[0] * (1 - 2 * w) + (prev[0] + next[0]) * w,
        curr[1] * (1 - 2 * w) + (prev[1] + next[1]) * w,
      ];
    }

    if (isClosedLoop) {
      const mx = (smoothed[0][0] + smoothed[n - 1][0]) * 0.5;
      const my = (smoothed[0][1] + smoothed[n - 1][1]) * 0.5;
      smoothed[0] = [mx, my];
      smoothed[n - 1] = [mx, my];
    }

    pts = smoothed;
  }

  // --- Stage C: Endpoint tip locking (keep tips cleanly anchored on actual font stroke ends) ---
  if (!isClosedLoop && n >= 3) {
    // Helper: if endpoint sticks into white space, pull it along the stroke until inside ink
    const pullTipInside = (endIdx: number, inwardIdx: number) => {
      let [ex, ey] = pts[endIdx];
      const [ix, iy] = pts[inwardIdx];
      const vx = ix - ex;
      const vy = iy - ey;
      const vLen = Math.hypot(vx, vy);
      if (vLen < 0.1) return;
      const ux = vx / vLen;
      const uy = vy / vLen;

      for (let s = 0; s < 10; s++) {
        if (sampleGrid(inDist, size, ex, ey) >= 1.1) break;
        ex += ux * 0.6;
        ey += uy * 0.6;
      }
      pts[endIdx] = [ex, ey];
    };

    pullTipInside(0, 1);
    pullTipInside(n - 1, n - 2);
  }

  // Final light polish pass on non-corner interior points & round to 0.1 precision
  const finalPts: StrokePoint[] = pts.map((p, i) => {
    if (!isClosedLoop && (i === 0 || i === n - 1)) return p;
    if (corners[i]) return p;
    const prev = pts[i === 0 ? n - 2 : i - 1];
    const next = pts[i === n - 1 ? 1 : i + 1];
    return [
      prev[0] * 0.16 + p[0] * 0.68 + next[0] * 0.16,
      prev[1] * 0.16 + p[1] * 0.68 + next[1] * 0.16,
    ];
  });

  return finalPts.map(([x, y]): StrokePoint => [
    Math.round(x * 10) / 10,
    Math.round(y * 10) / 10,
  ]);
}

/**
 * Fits normalized textbook stroke centerlines onto the EXACT rendered ink skeleton
 * of the active font (`Klee One` / `Gowun Dodum`) so every writing guide path sits
 * dead-center on the ghost glyph.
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

  const field = buildGlyphField(char, fontFamily, fontSize, yPos);
  if (!field) return strokes;

  // Stage 0: Global bounding-box fit onto the font's exact rendered ink bounds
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

  // Inset ink box by ~3.0 units so centerlines begin neatly inside the stroke body
  const inkW = Math.max(4, field.maxX - field.minX - 6.0);
  const inkH = Math.max(4, field.maxY - field.minY - 6.0);
  const inkCx = (field.minX + field.maxX) / 2;
  const inkCy = (field.minY + field.maxY) / 2;

  const rawScaleX = sW >= 12 ? inkW / sW : 1;
  const rawScaleY = sH >= 12 ? inkH / sH : 1;
  const scaleX = Math.max(0.75, Math.min(1.34, rawScaleX));
  const scaleY = Math.max(0.75, Math.min(1.34, rawScaleY));

  const boxFitted: StrokePoint[][] = strokes.map((st) =>
    st.map(([x, y]): StrokePoint => [
      (x - sCx) * scaleX + inkCx,
      (y - sCy) * scaleY + inkCy,
    ])
  );

  // Stages A + B + C: Register every stroke directly onto the font glyph's medial-axis ridges
  const registered = boxFitted.map((st) => registerStrokeOnGlyph(st, field));
  fittedStrokesCache.set(resultKey, registered);
  return registered;
}
