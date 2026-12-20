export type BuildingId =
  | 'updt'
  | 'rmaict'
  | 'du'
  | 'tech'
  | 'petronas'
  | 'forge'
  | 'lighthouse'
  | 'qard'
  | 'athletic'
  | 'archive'
  | 'zen'
  | 'heatmap'
  | 'workshop'
  | 'gba'
  | 'callbox';

export type BuildingShape =
  | { kind: 'cylinder'; radius: number; height: number }
  | { kind: 'oval'; radiusX: number; radiusZ: number; height: number }
  | { kind: 'box'; width: number; depth: number; height: number }
  | { kind: 'twin'; width: number; depth: number; height: number; spacing: number }
  | { kind: 'dome'; radius: number; baseHeight: number }
  | { kind: 'disc'; radius: number };

export type Ring = 'inner' | 'mid' | 'outer';

/** Walkability override. The default collision is derived from `shape`,
 *  but the near-LOD visuals are usually larger (foundation lips, porches,
 *  entrance pavilions) — these primitives, offset from `position`, are what
 *  the player actually collides with. Sized from a per-building audit of
 *  the rendered meshes (June 2026). */
export type Collider =
  | { kind: 'ellipse'; rx: number; rz: number; offset?: [number, number] }
  | { kind: 'box'; halfX: number; halfZ: number; offset?: [number, number] };

export interface BuildingDef {
  id: BuildingId;
  name: string;
  shortLabel: string;
  /** One-line plain-language description shown beneath every poetic title.
   *  10–15 words, no jargon — the line that tells a non-technical visitor
   *  what this building actually is. Surfaced in: each panel header, and
   *  the in-world Interact prompt. */
  subtitle: string;
  ring: Ring;
  position: [number, number, number];
  shape: BuildingShape;
  color: string;
  triggerRadius: number;
  panelSize: { w: number; h: number };
  colliders?: Collider[];
  /** Visual-top override in world units, for the camera's tall-building
   *  look-at bias. The default is derived from `shape`, but those margins are
   *  tuned for towers (parapet + roof + finial). A short, fully-modelled
   *  structure would clear the bias threshold on margin alone and tilt the
   *  frame up into empty sky. Set this to the actual mesh top instead. */
  visualTop?: number;
  /** Primary external call-to-action for this building's panel. Mirrored in
   *  the dialog chrome (unscaled action bar) so the link stays a full-size
   *  tap target even when the panel itself is scaled down on phones. */
  link?: { href: string; label: string };
}

export const BUILDINGS: BuildingDef[] = [
  // ─── INNER RING ──────────────────────────────────────────────────────────
  {
    id: 'updt',
    name: 'UPDT. Soccer Stadium',
    shortLabel: 'UPDT.',
    subtitle: 'A complete analytics package for football teams: ScoutPro before the match, Vision after it.',
    ring: 'inner',
    position: [0, 0, -30],
    shape: { kind: 'cylinder', radius: 13, height: 8 },
    color: '#b3dfd7',
    triggerRadius: 18,
    // Tall enough for the right-hand column plus the footer, with room to spare.
    panelSize: { w: 1280, h: 1380 },
    colliders: [{ kind: 'ellipse', rx: 15.4, rz: 11.4 }],
    link: { href: '/demo/scoutpro', label: 'Try the walkthrough' },
  },
  {
    id: 'rmaict',
    name: 'RMAICT Tower',
    shortLabel: 'RMAICT',
    subtitle: 'An AI internship building document-reading models for receipts and invoices.',
    ring: 'inner',
    position: [30, 0, 0],
    shape: { kind: 'box', width: 5, depth: 5, height: 14 },
    color: '#c97e58',
    triggerRadius: 6.5,
    panelSize: { w: 760, h: 850 },
    colliders: [{ kind: 'box', halfX: 3.0, halfZ: 3.0 }],
  },
  {
    id: 'du',
    name: 'Pong Baseball Scorekeeping',
    shortLabel: 'Pong Baseball',
    subtitle: 'A scorekeeping app for a house game, used by more than 70 people.',
    ring: 'inner',
    position: [0, 0, 30],
    shape: { kind: 'box', width: 10, depth: 7, height: 6 },
    color: '#f6f1e4',
    triggerRadius: 8.5,
    panelSize: { w: 760, h: 880 },
    colliders: [{ kind: 'box', halfX: 5.3, halfZ: 5.2, offset: [0, 1.35] }],
    link: { href: '/pong-baseball/', label: 'Open the app' },
  },

  // ─── MID RING ────────────────────────────────────────────────────────────
  {
    id: 'tech',
    name: 'The Tech Tower',
    shortLabel: 'Tech Tower',
    subtitle: 'B.S. Computer Science at Georgia Tech, graduating December 2026.',
    ring: 'mid',
    position: [-30, 0, -30],
    shape: { kind: 'box', width: 4.4, depth: 4.4, height: 14 },
    color: '#a8553c',
    triggerRadius: 7,
    panelSize: { w: 720, h: 760 },
    colliders: [{ kind: 'box', halfX: 2.6, halfZ: 2.6 }],
  },
  {
    id: 'petronas',
    name: 'Petronas Towers',
    shortLabel: 'Petronas Towers',
    subtitle: "Who I am, where I'm from, and what I build.",
    ring: 'mid',
    // Phase 4: nudged ~15u further NW so its base plaza no longer reads as
    // attached to Athletic's banners (Athletic sits at [55, 0, -20]).
    position: [35, 0, -55],
    shape: { kind: 'twin', width: 5, depth: 5, height: 28, spacing: 8 },
    color: '#c5cdd2',
    triggerRadius: 12,
    panelSize: { w: 900, h: 820 },
    colliders: [{ kind: 'box', halfX: 8.2, halfZ: 4.4 }],
  },
  {
    id: 'forge',
    name: 'The Forge',
    shortLabel: 'The Forge',
    subtitle: 'The languages, frameworks, and tools I work with.',
    ring: 'mid',
    position: [-25, 0, 25],
    shape: { kind: 'box', width: 8, depth: 6, height: 4 },
    color: '#b8b3a3',
    triggerRadius: 8,
    panelSize: { w: 760, h: 780 },
    colliders: [{ kind: 'box', halfX: 4.4, halfZ: 3.4 }],
  },
  {
    id: 'lighthouse',
    name: 'The Lighthouse',
    shortLabel: 'Lighthouse',
    subtitle: 'How to reach me — email, GitHub, LinkedIn, and resume.',
    ring: 'mid',
    position: [45, 0, 30],
    shape: { kind: 'cylinder', radius: 2, height: 14 },
    color: '#f6f1e4',
    triggerRadius: 5.5,
    panelSize: { w: 760, h: 780 },
    colliders: [{ kind: 'ellipse', rx: 3.55, rz: 3.55 }],
    link: { href: 'mailto:parthivfarazi@icloud.com', label: 'Email me' },
  },

  // ─── OUTER RING ──────────────────────────────────────────────────────────
  {
    id: 'qard',
    name: 'The Qard Greenhouse',
    shortLabel: 'Qard',
    subtitle: 'A fintech startup landing page with an interactive 3D card interface.',
    ring: 'outer',
    position: [-50, 0, -10],
    shape: { kind: 'dome', radius: 4, baseHeight: 1.2 },
    color: '#94e2c0',
    triggerRadius: 8,
    panelSize: { w: 760, h: 780 },
    colliders: [{ kind: 'ellipse', rx: 4.25, rz: 4.25 }],
    link: { href: '/qard/', label: 'Open the site' },
  },
  {
    id: 'athletic',
    name: 'The Athletic Stadium',
    shortLabel: 'Athletic',
    subtitle: 'A valuation model for 60+ college football programs, featured in The Athletic.',
    ring: 'outer',
    position: [55, 0, -20],
    shape: { kind: 'oval', radiusX: 12, radiusZ: 8, height: 6 },
    color: '#bcb6a0',
    triggerRadius: 14,
    panelSize: { w: 880, h: 1020 },
    colliders: [{ kind: 'ellipse', rx: 13.0, rz: 9.0 }, { kind: 'box', halfX: 3.4, halfZ: 1.0, offset: [0, 8.6] }],
  },
  {
    id: 'archive',
    name: 'The Whispering Archive',
    shortLabel: 'Archive',
    subtitle: 'A semantic search engine over 493,000 quotes using AI embeddings.',
    ring: 'outer',
    position: [-55, 0, 5],
    shape: { kind: 'box', width: 7, depth: 7, height: 4 },
    color: '#d6c5a0',
    triggerRadius: 8,
    panelSize: { w: 900, h: 780 },
    colliders: [{ kind: 'box', halfX: 3.9, halfZ: 3.9 }],
    link: { href: 'https://github.com/parthivFarazi/embeddingSearchLLM', label: 'View on GitHub' },
  },
  {
    id: 'zen',
    name: 'The Zen Garden',
    shortLabel: 'Zen Garden',
    subtitle: 'An AI mental-health journaling app with mood analysis and prompts.',
    ring: 'outer',
    position: [-40, 0, 45],
    shape: { kind: 'disc', radius: 5 },
    color: '#d4c8a0',
    triggerRadius: 7,
    panelSize: { w: 760, h: 780 },
    colliders: [{ kind: 'ellipse', rx: 0.5, rz: 0.5, offset: [3.4, -3.4] }, { kind: 'ellipse', rx: 0.4, rz: 0.4, offset: [4.4, -4.4] }, { kind: 'ellipse', rx: 0.4, rz: 0.4, offset: [-4.4, 4.4] }],
    link: { href: 'https://drive.google.com/file/d/1winoW97BaKeOOl89tJPT9pwWFyx36475/view?usp=drive_link', label: 'Watch the demo' },
  },
  {
    id: 'heatmap',
    name: 'The Heatmap Garden',
    shortLabel: 'Heatmap Garden',
    subtitle: 'A pipeline that scores the runs soccer players make without the ball.',
    ring: 'outer',
    position: [10, 0, 50],
    shape: { kind: 'disc', radius: 5 },
    color: '#e3a572',
    triggerRadius: 7,
    panelSize: { w: 820, h: 880 },
    colliders: [{ kind: 'ellipse', rx: 0.75, rz: 0.75 }],
    link: { href: 'https://devpost.com/software/xgenius', label: 'View on Devpost' },
  },
  {
    id: 'workshop',
    name: "The Robot's Workshop",
    shortLabel: 'Workshop',
    subtitle: 'A solar-powered robot that cleared litter from soccer fields.',
    ring: 'outer',
    position: [45, 0, 50],
    shape: { kind: 'box', width: 4, depth: 4, height: 3 },
    color: '#8b5a3c',
    triggerRadius: 5.5,
    panelSize: { w: 940, h: 780 },
    colliders: [{ kind: 'box', halfX: 1.6, halfZ: 1.6 }],
  },
  {
    // The Cartridge — oversized GBA lying on the grass. Outer ring, south
    // side, in the open gap between Zen Garden (−40,45) and Heatmap (10,50).
    id: 'gba',
    name: 'The Cartridge',
    shortLabel: 'Cartridge',
    subtitle: 'A Game Boy Advance game written in C for the original hardware.',
    ring: 'outer',
    position: [-15, 0, 60],
    shape: { kind: 'box', width: 4, depth: 2.5, height: 0.6 },
    color: '#7E6CBC',
    triggerRadius: 4.5,
    panelSize: { w: 820, h: 920 },
    colliders: [{ kind: 'box', halfX: 2.2, halfZ: 1.6 }],
    link: { href: 'https://github.com/parthivFarazi/GameBoyCGame', label: 'View on GitHub' },
  },
  {
    // The Callbox — an oversized phone booth standing alone in the empty
    // northern field. Same "oversized real object" idiom as the Cartridge.
    // Deliberately isolated: the project was a phone number you called from
    // wherever you were, so a lone booth in open grass IS the metaphor.
    // Nearest neighbour is Tech Tower at 32u; nearest decoration 23u.
    id: 'callbox',
    name: 'The Callbox',
    shortLabel: 'Callbox',
    subtitle: 'A voice tutor that taught software design patterns over a phone call.',
    ring: 'outer',
    position: [-25, 0, -62],
    shape: { kind: 'box', width: 2.1, depth: 2.1, height: 5.3 },
    color: '#b8443c',
    triggerRadius: 5,
    panelSize: { w: 900, h: 1030 },
    colliders: [{ kind: 'box', halfX: 1.35, halfZ: 1.35 }],
    // Fully modelled to ~5.3u (finial included), so no tower margin applies.
    visualTop: 5.3,
    // No external CTA: the Dialogflow CX agent's phone gateway is no longer
    // provisioned, so there is nothing honest to link to. The panel carries
    // the demo itself instead — see CallboxPanel's replayed transcript.
  },
];

export function getBuilding(id: BuildingId): BuildingDef {
  const b = BUILDINGS.find((x) => x.id === id);
  if (!b) throw new Error(`Unknown building: ${id}`);
  return b;
}

// Approximate top-of-mesh height in world units. Used by the camera to bias
// look-at Y so tall structures (Petronas, Tech Tower) stay in frame when the
// player walks up to them.
export function getVisualTopY(def: BuildingDef): number {
  if (def.visualTop != null) return def.visualTop;
  const s = def.shape;
  switch (s.kind) {
    case 'cylinder':
    case 'oval': return s.height + 1.5;
    case 'box': return s.height + 8;            // covers parapet + roof + finial
    case 'twin': return s.height + 10;          // covers spires + tip light
    case 'dome': return s.baseHeight + s.radius + 1;
    case 'disc': return 1;
  }
}

export function footprintHalfExtents(def: BuildingDef): { halfX: number; halfZ: number } | null {
  const s = def.shape;
  switch (s.kind) {
    case 'cylinder': return { halfX: s.radius, halfZ: s.radius };
    case 'oval': return { halfX: s.radiusX, halfZ: s.radiusZ };
    case 'box': return { halfX: s.width / 2, halfZ: s.depth / 2 };
    case 'twin': {
      const total = s.spacing + s.width;
      return { halfX: total / 2, halfZ: s.depth / 2 };
    }
    case 'dome': return { halfX: s.radius, halfZ: s.radius };
    case 'disc': return null;
  }
}
