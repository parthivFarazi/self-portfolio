import { AvatarBack, AvatarFront } from '@/components/quick-view/Avatar';

const LANTERNS = [
  { x: 1068, y: 226 },
  { x: 852, y: 228 },
  { x: 640, y: 222 },
  { x: 420, y: 232 },
  { x: 205, y: 226 },
];

const FIREFLIES = [
  { x: 905, y: 176, d: 0 },
  { x: 1012, y: 196, d: 1.3 },
  { x: 1150, y: 182, d: 2.1 },
  { x: 742, y: 186, d: 0.7 },
  { x: 520, y: 196, d: 1.8 },
  { x: 300, y: 188, d: 2.6 },
  { x: 96, y: 198, d: 0.4 },
];

function Lantern({ x, y, ids, order }: { x: number; y: number; ids: string; order: number }) {
  // The light comes on a moment after the one to its left.
  const lit = { ['--lit' as string]: `${520 + order * 130}ms` };
  return (
    <g className="hm-lantern">
      <circle className="hm-glow hm-lit" style={lit} cx={x} cy={y - 34} r="17" fill={`url(#${ids}-lamp)`} />
      <path d={`M${x} ${y} V${y - 31}`} stroke="#3a2f27" strokeWidth="2" strokeLinecap="round" />
      <path d={`M${x - 4} ${y - 31} H${x + 4}`} stroke="#3a2f27" strokeWidth="2" strokeLinecap="round" />
      <circle cx={x} cy={y - 35} r="3.4" fill="#5a4a3c" />
      <circle className="hm-lit" style={lit} cx={x} cy={y - 35} r="3.4" fill="#ffe9a6" />
    </g>
  );
}

/**
 * The island from the 3D version of this portfolio, flattened into a strip at
 * golden hour: hills, the brick plaza, lanterns and the mascot. The important
 * parts sit on the right, so they stay in view when a phone crops the left.
 */
export function IslandScene({ compact = false }: { compact?: boolean }) {
  // The small copy on the island's own card needs its own ids for the gradients.
  const ids = compact ? 'hmc' : 'hm';
  return (
    <svg
      className={compact ? 'hm-scene-mini' : 'hm-scene'}
      viewBox={compact ? '866 66 312 195' : '0 0 1200 260'}
      preserveAspectRatio={compact ? 'xMidYMid slice' : 'xMaxYMax slice'}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${ids}-sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8dc" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#ffe6a3" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffe6a3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${ids}-lamp`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffe9a6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${ids}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6bf9f" />
          <stop offset="100%" stopColor="#d8b48f" />
        </linearGradient>
        <linearGradient id={`${ids}-mid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bcbf85" />
          <stop offset="100%" stopColor="#a3b274" />
        </linearGradient>
        <linearGradient id={`${ids}-near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93b06a" />
          <stop offset="100%" stopColor="#7a9c59" />
        </linearGradient>
      </defs>

      {/* The low sun */}
      <circle cx="1000" cy="124" r="130" fill={`url(#${ids}-sun)`} />
      <circle cx="1000" cy="124" r="30" fill="#fff6d8" />

      {/* Far hills, hazy in the evening light */}
      <path d="M0 150 C150 112 300 142 450 126 S750 96 900 122 S1100 102 1200 128 V260 H0 Z" fill={`url(#${ids}-far)`} opacity="0.85" />

      {/* Middle hills, with a few of the island's buildings */}
      <path d="M0 178 C200 142 380 172 560 152 S880 152 1010 162 S1150 142 1200 152 V260 H0 Z" fill={`url(#${ids}-mid)`} />

      {/* Tower */}
      <g>
        <rect x="548" y="104" width="18" height="50" rx="1.5" fill="#c97e58" />
        <rect x="548" y="104" width="18" height="5" fill="#a8553c" />
        {[114, 124, 134, 144].map((y) => (
          <g key={y}>
            <rect x="552" y={y} width="3.5" height="4" fill="#ffe9a6" />
            <rect x="558.5" y={y} width="3.5" height="4" fill="#ffe9a6" opacity="0.75" />
          </g>
        ))}
      </g>

      {/* Stadium */}
      <g>
        <ellipse cx="716" cy="150" rx="50" ry="13" fill="#8fbfb6" />
        <ellipse cx="716" cy="146" rx="50" ry="13" fill="#b3dfd7" />
        <ellipse cx="716" cy="146" rx="36" ry="8" fill="#86ad6a" />
      </g>

      {/* House */}
      <g>
        <rect x="868" y="140" width="30" height="18" fill="#c97e58" />
        <path d="M863 141 L883 126 L903 141 Z" fill="#4a3b33" />
        <rect x="879" y="146" width="7" height="8" fill="#ffe9a6" />
      </g>

      {/* Lighthouse */}
      <g>
        <path d="M1120 152 L1125 104 H1139 L1144 152 Z" fill="#fffaee" />
        <path d="M1122.4 130 H1141.6 L1142.6 140 H1121.4 Z" fill="#c97e58" />
        <path d="M1124.3 112 H1139.7 L1140.5 120 H1123.5 Z" fill="#c97e58" />
        <rect x="1126" y="92" width="12" height="11" fill="#8a7a63" />
        {/* The lighthouse comes on last. */}
        <g className="hm-lit" style={{ ['--lit' as string]: '1300ms' }}>
          <circle className="hm-glow" cx="1132" cy="97" r="20" fill={`url(#${ids}-lamp)`} />
          <rect x="1126" y="92" width="12" height="11" fill="#ffe9a6" />
        </g>
        <path d="M1123 93 L1132 83 L1141 93 Z" fill="#a8553c" />
      </g>

      {/* Near ground */}
      <path d="M0 202 C240 182 520 207 760 192 S1080 190 1200 198 V260 H0 Z" fill={`url(#${ids}-near)`} />

      {/* The brick path and the plaza */}
      <path d="M860 222 C700 212 520 236 300 226 S80 236 0 230 V243 C100 249 300 239 520 249 S720 228 860 236 Z" fill="#cf8f6b" />
      <path d="M860 226 C700 217 520 240 300 230 S80 240 0 234" fill="none" stroke="#e2ad8b" strokeWidth="1.5" strokeDasharray="9 7" opacity="0.8" />
      <ellipse cx="962" cy="228" rx="112" ry="19" fill="#cf8f6b" />
      <ellipse cx="962" cy="228" rx="82" ry="13" fill="none" stroke="#e2ad8b" strokeWidth="1.5" strokeDasharray="9 7" opacity="0.85" />
      <ellipse cx="962" cy="228" rx="46" ry="7" fill="#dba07c" />

      {LANTERNS.map((lantern) => (
        <Lantern
          key={lantern.x}
          x={lantern.x}
          y={lantern.y}
          ids={ids}
          order={LANTERNS.filter((other) => other.x < lantern.x).length}
        />
      ))}

      {/* The mascot, small, on the plaza */}
      <g transform="translate(943 157)">
        <g className="hm-mascot">
          <AvatarFront size={74} className="" crest={false} portraitHead />
        </g>
      </g>

      {FIREFLIES.map((fly) => (
        <circle key={fly.x} className="hm-firefly" cx={fly.x} cy={fly.y} r="1.7" fill="#fff3b8" style={{ animationDelay: `${fly.d}s` }} />
      ))}

      {/* The land rests on the page's paper */}
      {compact ? null : <path className="hm-scene-paper" d="M0 251 C300 243 800 261 1200 249 V261 H0 Z" />}
    </svg>
  );
}

/** A short strip of the path for the foot of the page, with the mascot walking off. */
export function IslandFooter() {
  return (
    <svg className="hm-foot-scene" viewBox="0 0 600 96" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <radialGradient id="hm-lamp-foot" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffe9a6" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* A low mound, so the strip has no hard edges */}
      <path d="M0 96 C130 62 470 62 600 96 Z" fill="#93b06a" />
      <ellipse cx="300" cy="84" rx="150" ry="5.5" fill="#cf8f6b" />
      {[170, 430].map((x) => (
        <g key={x}>
          <circle className="hm-glow" cx={x} cy="42" r="17" fill="url(#hm-lamp-foot)" />
          <path d={`M${x} 80 V45`} stroke="#3a2f27" strokeWidth="2" strokeLinecap="round" />
          <path d={`M${x - 4} 45 H${x + 4}`} stroke="#3a2f27" strokeWidth="2" strokeLinecap="round" />
          <circle cx={x} cy="41" r="3.4" fill="#ffe9a6" />
        </g>
      ))}
      <g transform="translate(284 18)">
        <AvatarBack size={64} className="" />
      </g>
    </svg>
  );
}
