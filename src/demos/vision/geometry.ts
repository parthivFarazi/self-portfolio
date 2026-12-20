// Pitch calibration maths for the Vision review demo. This mirrors the
// grading rules in updateVision/visionNew/scripts/compute_homography_from_yolo_pose.py:
// same pitch model (120 x 70 m), same inlier threshold, same spread score and
// the same GOOD / MEDIUM / BAD / FAILED cut-offs.

export type Mat3 = number[][];
export type Status = 'GOOD' | 'MEDIUM' | 'BAD' | 'FAILED';

export interface Pair {
  /** Pixel position in the source frame. */
  x: number;
  y: number;
  /** Pitch position in metres. */
  X: number;
  Y: number;
}

export interface FitResult {
  status: Status;
  pointsUsed: number;
  error: number | null;
  spread: number;
  /** Pitch (metres) to pixel. Null when no fit exists. */
  H: Mat3 | null;
}

export const PITCH_LENGTH = 120;
export const PITCH_WIDTH = 70;
export const INLIER_THRESHOLD_M = 5.0;

export const THRESHOLDS = {
  good: { points: 6, error: 1.5, spread: 0.3 },
  medium: { points: 4, error: 4.0, spread: 0.12 },
} as const;

export function classify(pointsUsed: number, error: number | null, spread: number): Status {
  if (error == null || pointsUsed < 4) return 'FAILED';
  const { good, medium } = THRESHOLDS;
  if (pointsUsed >= good.points && error <= good.error && spread >= good.spread) return 'GOOD';
  if (pointsUsed >= medium.points && error <= medium.error && spread >= medium.spread) return 'MEDIUM';
  return 'BAD';
}

export function applyH(H: Mat3, x: number, y: number): { x: number; y: number; w: number } {
  const w = H[2][0] * x + H[2][1] * y + H[2][2];
  return {
    x: (H[0][0] * x + H[0][1] * y + H[0][2]) / w,
    y: (H[1][0] * x + H[1][1] * y + H[1][2]) / w,
    w,
  };
}

function multiply(a: Mat3, b: Mat3): Mat3 {
  const out: Mat3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
    }
  }
  return out;
}

export function invert3(m: Mat3): Mat3 | null {
  const [a, b, c] = m[0];
  const [d, e, f] = m[1];
  const [g, h, i] = m[2];
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (!Number.isFinite(det) || Math.abs(det) < 1e-14) return null;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

/** Gaussian elimination with partial pivoting. Returns null if singular. */
function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, r) => [...row, b[r]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-12) return null;
    [M[col], M[pivot]] = [M[pivot], M[col]];
    for (let r = col + 1; r < n; r += 1) {
      const factor = M[r][col] / M[col][col];
      for (let c = col; c <= n; c += 1) M[r][c] -= factor * M[col][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r -= 1) {
    let sum = M[r][n];
    for (let c = r + 1; c < n; c += 1) sum -= M[r][c] * x[c];
    x[r] = sum / M[r][r];
  }
  return x.every(Number.isFinite) ? x : null;
}

/** Similarity transform that centres points and scales mean distance to sqrt(2). */
function normaliser(points: Array<{ x: number; y: number }>): Mat3 {
  const n = points.length;
  const cx = points.reduce((s, p) => s + p.x, 0) / n;
  const cy = points.reduce((s, p) => s + p.y, 0) / n;
  const mean = points.reduce((s, p) => s + Math.hypot(p.x - cx, p.y - cy), 0) / n;
  const scale = mean > 1e-9 ? Math.SQRT2 / mean : 1;
  return [[scale, 0, -scale * cx], [0, scale, -scale * cy], [0, 0, 1]];
}

/** Least-squares homography taking pixel points to pitch points. */
export function fitPixelToPitch(pairs: Pair[]): Mat3 | null {
  if (pairs.length < 4) return null;
  const src = pairs.map((p) => ({ x: p.x, y: p.y }));
  const dst = pairs.map((p) => ({ x: p.X, y: p.Y }));
  const Ts = normaliser(src);
  const Td = normaliser(dst);
  const rows: number[][] = [];
  const rhs: number[] = [];
  pairs.forEach((_, k) => {
    const s = applyH(Ts, src[k].x, src[k].y);
    const d = applyH(Td, dst[k].x, dst[k].y);
    rows.push([s.x, s.y, 1, 0, 0, 0, -d.x * s.x, -d.x * s.y]);
    rhs.push(d.x);
    rows.push([0, 0, 0, s.x, s.y, 1, -d.y * s.x, -d.y * s.y]);
    rhs.push(d.y);
  });
  // Normal equations: (A^T A) h = A^T b.
  const AtA = Array.from({ length: 8 }, () => new Array<number>(8).fill(0));
  const Atb = new Array<number>(8).fill(0);
  rows.forEach((row, r) => {
    for (let i = 0; i < 8; i += 1) {
      Atb[i] += row[i] * rhs[r];
      for (let j = 0; j < 8; j += 1) AtA[i][j] += row[i] * row[j];
    }
  });
  const h = solveLinear(AtA, Atb);
  if (!h) return null;
  const Hn: Mat3 = [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
  const TdInv = invert3(Td);
  if (!TdInv) return null;
  return multiply(multiply(TdInv, Hn), Ts);
}

function hullArea(points: Array<{ x: number; y: number }>): number {
  if (points.length < 3) return 0;
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: typeof pts[0], a: typeof pts[0], b: typeof pts[0]) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: typeof pts = [];
  pts.forEach((p) => {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  });
  const upper: typeof pts = [];
  [...pts].reverse().forEach((p) => {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  });
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  let area = 0;
  hull.forEach((p, i) => {
    const q = hull[(i + 1) % hull.length];
    area += p.x * q.y - q.x * p.y;
  });
  return Math.abs(area) / 2;
}

/** How much of the frame the matched landmarks cover, from 0 to 1. */
export function spreadScore(points: Array<{ x: number; y: number }>, width: number, height: number): number {
  if (points.length < 2) return 0;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const linear = 0.5 * ((Math.max(...xs) - Math.min(...xs)) / width + (Math.max(...ys) - Math.min(...ys)) / height);
  const area = points.length >= 3 ? Math.min(1, (hullArea(points) / (width * height)) * 8) : 0;
  return Math.max(0, Math.min(1, 0.6 * area + 0.4 * linear));
}

/** Fit a pitch from hand-placed landmarks and grade it with the pipeline's rules. */
export function gradePairs(pairs: Pair[], width: number, height: number): FitResult | null {
  if (pairs.length < 4) return null;
  const pixelToPitch = fitPixelToPitch(pairs);
  if (!pixelToPitch) return { status: 'FAILED', pointsUsed: 0, error: null, spread: 0, H: null };
  const errors = pairs.map((p) => {
    const q = applyH(pixelToPitch, p.x, p.y);
    return Math.hypot(q.x - p.X, q.y - p.Y);
  });
  const inliers = pairs.filter((_, k) => errors[k] <= INLIER_THRESHOLD_M);
  if (inliers.length < 4) return { status: 'FAILED', pointsUsed: inliers.length, error: null, spread: 0, H: null };
  const error = errors.filter((e) => e <= INLIER_THRESHOLD_M).reduce((s, e) => s + e, 0) / inliers.length;
  const spread = spreadScore(inliers, width, height);
  return {
    status: classify(inliers.length, error, spread),
    pointsUsed: inliers.length,
    error,
    spread,
    H: invert3(pixelToPitch),
  };
}

function pitchPolylines(): Array<Array<[number, number]>> {
  const L = PITCH_LENGTH;
  const W = PITCH_WIDTH;
  const lines: Array<Array<[number, number]>> = [
    [[0, 0], [L, 0], [L, W], [0, W], [0, 0]],
    [[L / 2, 0], [L / 2, W]],
    [[0, 14.5], [20.15, 14.5], [20.15, 55.5], [0, 55.5]],
    [[L, 14.5], [99.85, 14.5], [99.85, 55.5], [L, 55.5]],
    [[0, 25.84], [5.5, 25.84], [5.5, 44.16], [0, 44.16]],
    [[L, 25.84], [114.5, 25.84], [114.5, 44.16], [L, 44.16]],
  ];
  const circle: Array<[number, number]> = [];
  for (let deg = 0; deg <= 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    circle.push([L / 2 + 9.15 * Math.cos(rad), W / 2 + 9.15 * Math.sin(rad)]);
  }
  lines.push(circle);
  return lines;
}

const PITCH_LINES = pitchPolylines();

/**
 * SVG path for the pitch markings projected into the frame. Lines are sampled
 * every metre so that pieces behind the camera can be dropped cleanly.
 */
export function pitchPath(H: Mat3, width: number, height: number): string {
  const inverse = invert3(H);
  const reference = inverse ? applyH(inverse, width / 2, height / 2) : null;
  const refSign = reference ? Math.sign(applyH(H, reference.x, reference.y).w) || 1 : 1;
  const limit = Math.max(width, height) * 4;
  const parts: string[] = [];
  PITCH_LINES.forEach((line) => {
    let drawing = false;
    for (let k = 0; k < line.length - 1; k += 1) {
      const [x0, y0] = line[k];
      const [x1, y1] = line[k + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = k === 0 ? 0 : 1; s <= steps; s += 1) {
        const t = s / steps;
        const p = applyH(H, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
        const visible =
          Math.sign(p.w) === refSign && Math.abs(p.w) > 1e-9 && Math.abs(p.x) < limit && Math.abs(p.y) < limit;
        if (!visible) {
          drawing = false;
        } else {
          parts.push(`${drawing ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
          drawing = true;
        }
      }
    }
  });
  return parts.join(' ');
}
