import type { CSSProperties, ReactNode } from 'react';
import { numberOf } from './board';

/**
 * One small diagram for each project, drawn the way a coach draws on a tactics
 * board: a thin ink line, circles and crosses, and one dashed line in the
 * project's own colour for the thing that moves.
 */

/** The dashed line, ending in an arrowhead that points the way it was heading. */
function Run({ d, end, dir }: { d: string; end: [number, number]; dir: [number, number] }) {
  const length = Math.hypot(dir[0], dir[1]) || 1;
  const bx = -dir[0] / length;
  const by = -dir[1] / length;
  const cos = Math.cos(0.6);
  const sin = Math.sin(0.6);
  const size = 4.6;
  const wing = (s: number) =>
    `${(end[0] + size * (bx * cos - s * by * sin)).toFixed(1)} ${(end[1] + size * (s * bx * sin + by * cos)).toFixed(1)}`;
  return (
    <>
      <path className="bd-run" d={d} />
      <path
        className="bd-acc bd-head"
        d={`M${wing(1)}L${end[0]} ${end[1]}L${wing(-1)}`}
        // Which way the head points, for the small push it makes when the run moves.
        style={{ ['--ax' as string]: (-bx).toFixed(3), ['--ay' as string]: (-by).toFixed(3) } as CSSProperties}
      />
    </>
  );
}

const cross = (x: number, y: number, r = 2.6) => `M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`;

const DRAWINGS: Record<string, ReactNode> = {
  // A pitch, and a run through it.
  updt: (
    <>
      <rect x="4" y="9" width="40" height="30" rx="1" />
      <path d="M24 9V39M44 17H36V31H44M4 17H12V31H4" />
      <circle cx="24" cy="24" r="5.5" />
      <Run d="M9 34.5C18 34.5 19 30 24 24S30 15.5 38.5 14" end={[38.5, 14]} dir={[8.5, -1.5]} />
    </>
  ),
  // The diamond, and a steal from first to second.
  'pong-baseball': (
    <>
      <path d="M24 7L41 24L24 41L7 24Z" />
      <circle cx="24" cy="24" r="3" />
      <path className="bd-solid" d="M24 4.2l2.8 2.8-2.8 2.8-2.8-2.8zM41 21.2l2.8 2.8-2.8 2.8-2.8-2.8zM7 21.2l2.8 2.8-2.8 2.8-2.8-2.8zM24 38.2l2.8 2.8-2.8 2.8-2.8-2.8z" />
      <Run d="M44.5 17.5Q41.5 8 31.5 4" end={[31.5, 4]} dir={[-10, -4]} />
    </>
  ),
  // The card, turning.
  qard: (
    <>
      <g transform="rotate(-10 24 22)">
        <rect x="8" y="11" width="32" height="21" rx="3" />
        <path d="M8 17.5H40" />
        <rect x="12" y="22" width="7" height="5" rx="1" />
      </g>
      <Run d="M8 38.5Q24 46.5 40 37" end={[40, 37]} dir={[16, -9.5]} />
    </>
  ),
  // A football field, being measured.
  valuations: (
    <>
      <rect className="bd-tint" x="38" y="16" width="6" height="22" />
      <rect x="4" y="16" width="40" height="22" rx="1" />
      <path d="M10 16V38M38 16V38M17 16V38M24 16V38M31 16V38" />
      <path className="bd-run" d="M10 9H38" />
      <path className="bd-acc" d="M10 6V12M38 6V12" />
    </>
  ),
  // A query, and the quotes nearest to it.
  'quote-search': (
    <>
      {[
        [8, 10],
        [41, 8],
        [42, 27],
        [9, 36],
        [21, 42],
        [39, 40],
        [20, 6],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" />
      ))}
      <path className="bd-run" d="M26.3 21.6L30 15.4M22.2 23.5L18.4 22.6M26.2 26.3L28.9 31" />
      <circle className="bd-dot" cx="31.2" cy="13.4" r="2.3" />
      <circle className="bd-dot" cx="16.1" cy="22.1" r="2.3" />
      <circle className="bd-dot" cx="30" cy="33" r="2.3" />
      <path className="bd-acc" d={cross(25, 24, 2.8)} />
    </>
  ),
  // A dribble past defenders, towards the goal.
  'vini-run': (
    <>
      <path d="M31 10.5V5H44V10.5" />
      <path d={`${cross(17.5, 28)}${cross(32.5, 22.5)}${cross(15, 14)}`} />
      <circle cx="8.5" cy="39.5" r="3" />
      <Run d="M12 38C20 37.5 25 33 24 27S31 15.5 37 11.5" end={[37, 11.5]} dir={[6, -4]} />
    </>
  ),
  // Mood over time, and one check-in.
  soothe: (
    <>
      <path d="M5 39H43" />
      <path d="M5 29C11 29 12 15 19 15S27 31 33 27S39 13 43 13" />
      <path className="bd-run" d="M19 19V39" />
      <circle className="bd-hollow" cx="33" cy="27" r="2.4" />
      <circle className="bd-dot" cx="19" cy="15" r="2.6" />
    </>
  ),
  // A run made without the ball, behind the defenders.
  xgenius: (
    <>
      <circle cx="8.5" cy="38" r="3" />
      <circle className="bd-solid" cx="14.2" cy="35.2" r="1.3" />
      <path d={`${cross(31, 16.5)}${cross(19.5, 29)}`} />
      <circle cx="9" cy="11.5" r="3" />
      <Run d="M13 11.5C25 11.5 26 31 40.5 31.5" end={[40.5, 31.5]} dir={[13, 1.5]} />
    </>
  ),
  // A receipt, with the line being read.
  'receipt-reader': (
    <>
      <path d="M13 5H35V42L31.3 39L27.7 42L24 39L20.3 42L16.7 39L13 42Z" />
      <path d="M17.5 12H30.5M17.5 18H27M17.5 34H25" />
      <path className="bd-acc" d="M17.5 26H30.5" />
      <path className="bd-run" d="M5 26H11M37 26H43" />
    </>
  ),
  // A voice, and the answer coming back.
  'voice-tutor': (
    <>
      <path d="M8 18V22M12 15V25M16 11V29M20 16V24M24 8V32M28 13V27M32 10V30M36 16V24M40 18V22" />
      <Run d="M40 36Q24 46 9 37.5" end={[9, 37.5]} dir={[-15, -8.5]} />
    </>
  ),
  // The robot, and its path to the litter.
  robot: (
    <>
      <rect x="6" y="28" width="13" height="13" rx="2" />
      <path d="M3.5 31V38M21.5 31V38" />
      <circle cx="12.5" cy="32.5" r="1.4" />
      <path d={`${cross(39.5, 10.5)}${cross(36, 35, 2)}`} />
      <Run d="M19 31C28 30 26 16 34.5 12.5" end={[34.5, 12.5]} dir={[8.5, -3.5]} />
    </>
  ),
  // The island and its lighthouse.
  island: (
    <>
      <path d="M4 38H44M10 43H38" />
      <path d="M6 38C10 28 17 31 22 26S33 28 42 38" />
      <path d="M28.5 30L29.5 17H33.5L34.5 30M28.8 13L31.5 9.5L34.2 13" />
      <rect className="bd-dot" x="29.5" y="13" width="4" height="4" />
      <path className="bd-run" d="M37 15H43.5M26 15H19.5" />
    </>
  ),
};

export function Emblem({ slug }: { slug: string }) {
  const drawing = DRAWINGS[slug];
  if (!drawing) return null;
  return (
    <svg
      className="bd-emblem"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {drawing}
    </svg>
  );
}

/** A project's diagram with its number underneath. It sits beside the project's name. */
export function Mark({ slug }: { slug: string }) {
  return (
    <span className="bd-mark" aria-hidden="true">
      <Emblem slug={slug} />
      <span className="bd-no">{numberOf(slug)}</span>
    </span>
  );
}
