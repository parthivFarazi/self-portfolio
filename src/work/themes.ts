import type { CSSProperties } from 'react';

/** The drawing that repeats faintly behind the top of a project's page. */
export type Motif =
  | 'diamond'
  | 'cards'
  | 'stars'
  | 'pixels'
  | 'ruled'
  | 'receipt'
  | 'runs'
  | 'waves'
  | 'grid'
  | 'pitch'
  | 'bars';

/** One project's own colours: a sky that fades into its paper, and an accent. */
export interface Theme {
  sky: string;
  mid: string;
  base: string;
  accent: string;
  motif: Motif;
}

export const THEMES = {
  // Stadium teal and pitch markings.
  updt: { sky: '#c5e7da', mid: '#dcefe0', base: '#e4f1e7', accent: '#1c6e55', motif: 'pitch' },
  // The app's night navy, with a baseball diamond.
  'pong-baseball': { sky: '#cbd5ee', mid: '#e1e1ee', base: '#e8e9f2', accent: '#24346b', motif: 'diamond' },
  // The purple of the Qard card.
  qard: { sky: '#d9ccf5', mid: '#eadcf3', base: '#f0e7f6', accent: '#5b3cc4', motif: 'cards' },
  // Georgia Tech gold, with a chart.
  valuations: { sky: '#ead9a6', mid: '#f1e5c4', base: '#f6edd1', accent: '#7d6520', motif: 'bars' },
  // Dusk indigo, with points in space.
  'quote-search': { sky: '#cfcdee', mid: '#e1dcef', base: '#e9e7f4', accent: '#413c80', motif: 'stars' },
  // The green of the pitch, in pixels.
  'vini-run': { sky: '#cbe6cb', mid: '#dfeed4', base: '#e8f1de', accent: '#2c6a3a', motif: 'pixels' },
  // The sage green of the app, on ruled journal paper.
  soothe: { sky: '#d0e4d6', mid: '#e3eddd', base: '#e7f0e3', accent: '#3c6b56', motif: 'ruled' },
  // Receipt paper and brick.
  'receipt-reader': { sky: '#f2cfbc', mid: '#f7e0cf', base: '#f9e8db', accent: '#96482f', motif: 'receipt' },
  // Grass, with the path of a run.
  xgenius: { sky: '#d8e4b9', mid: '#e7ebcb', base: '#eef0d8', accent: '#4d6a2c', motif: 'runs' },
  // Lagoon teal, with sound waves.
  'voice-tutor': { sky: '#c4e2e4', mid: '#dbede9', base: '#e2f0ee', accent: '#24616b', motif: 'waves' },
  // Sunlight, on a blueprint grid.
  robot: { sky: '#f5dfa0', mid: '#f8eac1', base: '#faefcf', accent: '#8a6410', motif: 'grid' },
  // The sea around the island.
  island: { sky: '#c9e3dc', mid: '#dcede6', base: '#e6f1ea', accent: '#2c6f66', motif: 'waves' },
} satisfies Record<string, Theme>;

export type ThemeKey = keyof typeof THEMES;

/** The CSS variables a themed page reads. */
export function themeStyle(theme: Theme): CSSProperties {
  return {
    '--pg-sky': theme.sky,
    '--pg-mid': theme.mid,
    '--pg-base': theme.base,
    '--pg-accent': theme.accent,
    '--vr-accent': theme.accent,
  } as CSSProperties;
}
