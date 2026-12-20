import raw from './segments.json';
import type { Mat3, Status } from './geometry';

export interface Landmark {
  name: string;
  label: string;
  /** Pixel position in the source frame. */
  x: number;
  y: number;
  /** Pitch position in metres. */
  X: number;
  Y: number;
}

export interface Segment {
  id: string;
  label: string;
  img: string;
  queue: 'flagged' | 'passed';
  status: Status;
  pointsUsed: number;
  pointsVisible: number;
  error: number | null;
  spread: number;
  failureReason: string | null;
  /** Pitch (metres) to pixel, as fitted by the pipeline. */
  H: Mat3 | null;
  keypoints: Array<{ name: string; x: number; y: number }>;
  redo: Landmark[] | null;
}

export const FRAME_W = raw.width;
export const FRAME_H = raw.height;
export const SEGMENTS = raw.segments as unknown as Segment[];

export function segmentById(id: string): Segment {
  const found = SEGMENTS.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown segment: ${id}`);
  return found;
}

export function formatError(error: number | null): string {
  return error == null ? 'No fit' : `${error.toFixed(2)} m`;
}

/** Grade counts for the full batch the pipeline graded (homography_quality_report.csv). */
export const BATCH = { total: 3096, good: 683, medium: 1991, bad: 393, failed: 29 } as const;
