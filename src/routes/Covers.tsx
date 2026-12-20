import type { ReactNode } from 'react';
import detect from '@/demos/vision/detect.json';
import { FRAME_H, FRAME_W } from '@/demos/vision/data';
import { pitchPath, type Mat3 } from '@/demos/vision/geometry';
import { THEMES, themeStyle, type ThemeKey } from '@/work/themes';
import '@/work/themes.css';
import pongLeaderboard from '../../images-webp/pongBaseball/lineupCard.webp';
import pongLive from '../../images-webp/pongBaseball/liveScore.webp';
import sootheEvening from '../../images-webp/sootheZenGarden/eveningCheckIn.webp';
import sootheMorning from '../../images-webp/sootheZenGarden/morningCheckIn.webp';
import robotFront from '../../images-webp/robot/frontView.webp';
import { IslandScene } from './IslandScene';

export type CoverKey = ThemeKey | 'island';

const INK = '#2a2520';
const CREAM = '#fffcf3';
const PITCH_LINES = pitchPath(detect.H as Mat3, FRAME_W, FRAME_H);

/** A phone holding a real screenshot of the app. */
function Phone({ id, x, y, w, h, src, rotate }: { id: string; x: number; y: number; w: number; h: number; src: string; rotate: number }) {
  const r = w * 0.16;
  return (
    <g className="cv-lift" transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill="#1f1b18" />
      <clipPath id={id}>
        <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={r - 3} />
      </clipPath>
      <image href={src} x={x + 4} y={y + 4} width={w - 8} height={h - 8} preserveAspectRatio="xMidYMin slice" clipPath={`url(#${id})`} />
    </g>
  );
}

/** The picture for each project. Every one is drawn on a 320 by 200 board. */
const ART: Partial<Record<ThemeKey, (accent: string) => ReactNode>> = {
  // A browser window showing Vision's real output on a real frame.
  updt: () => (
    <g className="cv-lift">
      <rect x="36" y="24" width="248" height="162" rx="10" fill={CREAM} />
      <circle cx="49" cy="35" r="2.7" fill="#d9a08a" />
      <circle cx="58" cy="35" r="2.7" fill="#e3c781" />
      <circle cx="67" cy="35" r="2.7" fill="#9fc29a" />
      <rect x="84" y="30.5" width="124" height="9" rx="4.5" fill="#efe6d2" />
      <clipPath id="cv-updt">
        <path d="M36 46 H284 V176 a10 10 0 0 1 -10 10 H46 a10 10 0 0 1 -10 -10 Z" />
      </clipPath>
      <g clipPath="url(#cv-updt)">
        <svg x="36" y="46" width="248" height="140" viewBox={`0 0 ${FRAME_W} ${FRAME_H}`} preserveAspectRatio="xMidYMid slice">
          <image href={detect.img} width={FRAME_W} height={FRAME_H} />
          <path d={PITCH_LINES} fill="none" stroke="rgba(0,0,0,.45)" strokeWidth="16" />
          <path d={PITCH_LINES} fill="none" stroke="#ffe14a" strokeWidth="8" />
          {detect.players.map((p, k) => (
            <rect
              key={k}
              x={p.box[0]}
              y={p.box[1]}
              width={p.box[2] - p.box[0]}
              height={p.box[3] - p.box[1]}
              fill="rgba(88,224,255,.14)"
              stroke="#58e0ff"
              strokeWidth="7"
            />
          ))}
        </svg>
      </g>
    </g>
  ),

  // Two phones: the leaderboard behind, live scoring in front.
  'pong-baseball': () => (
    <>
      <Phone id="cv-pong-b" x={176} y={42} w={88} h={186} src={pongLeaderboard} rotate={7} />
      <Phone id="cv-pong-a" x={82} y={24} w={96} h={202} src={pongLive} rotate={-5} />
    </>
  ),

  // The credit card from the landing page.
  qard: () => (
    <>
      <defs>
        <linearGradient id="cv-qard-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7d56e6" />
          <stop offset="1" stopColor="#2a1662" />
        </linearGradient>
      </defs>
      <g transform="rotate(9 160 100)" opacity="0.6">
        <rect x="76" y="46" width="180" height="112" rx="14" fill="#b9a2ee" />
      </g>
      <g className="cv-lift" transform="rotate(-9 160 100)">
        <rect x="66" y="42" width="188" height="118" rx="14" fill="url(#cv-qard-g)" />
        <path d="M66 118 C122 92 152 150 254 108" fill="none" stroke="#a98bf5" strokeWidth="1.4" opacity="0.55" />
        <path d="M66 134 C130 110 162 162 254 126" fill="none" stroke="#a98bf5" strokeWidth="1.4" opacity="0.4" />
        <rect x="84" y="62" width="30" height="22" rx="5" fill="#dccdff" />
        <path d="M84 73 H114 M99 62 V84" stroke="#7d56e6" strokeWidth="1.2" />
        {[84, 120, 156, 192].map((x) => (
          <rect key={x} x={x} y="110" width="28" height="6" rx="3" fill="#cdbcf7" opacity="0.85" />
        ))}
        <text x="236" y="80" textAnchor="end" fontFamily="var(--rw-sans)" fontSize="21" fontWeight="700" fill="#ffffff">
          Qard
        </text>
        <text x="84" y="144" fontFamily="var(--rw-mono)" fontSize="7.5" letterSpacing="1.2" fill="#dccdff">
          MAXIMIZE REWARDS
        </text>
      </g>
    </>
  ),

  // A printed page with the question the project answered, and a chart.
  valuations: (accent) => (
    <g className="cv-lift" transform="rotate(-3 160 100)">
      <rect x="64" y="20" width="192" height="174" rx="5" fill={CREAM} />
      <text x="80" y="48" fontFamily="var(--rw-serif)" fontSize="17" fill={INK}>
        What is a football
      </text>
      <text x="80" y="67" fontFamily="var(--rw-serif)" fontSize="17" fill={INK}>
        program worth?
      </text>
      <path d="M80 77 H240" stroke={INK} strokeWidth="0.8" />
      {[
        [84, 30],
        [108, 50],
        [132, 38],
        [156, 66],
        [180, 44],
        [204, 56],
      ].map(([x, h], k) => (
        <rect key={x} x={x} y={160 - h} width="16" height={h} rx="1.5" fill={k === 3 ? INK : '#c9a53b'} />
      ))}
      <path d="M80 160 H240" stroke={INK} strokeWidth="1" />
      <rect x="80" y="170" width="160" height="8" rx="4" fill="#ece3cd" />
      <rect x="80" y="170" width="74" height="8" rx="4" fill={INK} />
      <rect x="150" y="170" width="40" height="8" fill={accent} opacity="0.75" />
    </g>
  ),

  // A search box and the quotes it finds.
  'quote-search': (accent) => (
    <>
      <g className="cv-lift">
        <rect x="40" y="30" width="240" height="38" rx="19" fill={CREAM} />
        <circle cx="62" cy="48" r="6.5" fill="none" stroke={accent} strokeWidth="2" />
        <path d="M67 53 L72.5 58.5" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <text x="82" y="53" fontFamily="var(--rw-sans)" fontSize="12.5" fill="#534a3e">
          search by meaning
        </text>
      </g>
      {[
        { y: 82, o: 0.9, w: 150 },
        { y: 120, o: 0.68, w: 128 },
        { y: 158, o: 0.46, w: 142 },
      ].map((row) => (
        <g key={row.y} opacity={row.o}>
          <rect x="52" y={row.y} width="216" height="30" rx="9" fill={CREAM} />
          <text x="62" y={row.y + 27} fontFamily="var(--rw-serif)" fontSize="30" fill={accent}>
            “
          </text>
          <rect x="86" y={row.y + 9} width={row.w} height="4" rx="2" fill={accent} opacity="0.4" />
          <rect x="86" y={row.y + 18} width={row.w * 0.62} height="4" rx="2" fill={accent} opacity="0.25" />
        </g>
      ))}
    </>
  ),

  // A handheld console with the game's title screen on it.
  'vini-run': () => (
    <g className="cv-lift">
      <rect x="22" y="38" width="276" height="130" rx="36" fill="#5e5cae" />
      <path d="M58 38 H262 a36 36 0 0 1 34 24 H24 a36 36 0 0 1 34 -24 Z" fill="#7371c4" opacity="0.6" />
      <rect x="92" y="50" width="136" height="104" rx="9" fill="#23213a" />
      <image
        href="/home/vini-run.png"
        x="99"
        y="57"
        width="122"
        height="81.3"
        preserveAspectRatio="xMidYMid slice"
        style={{ imageRendering: 'pixelated' }}
      />
      <path d="M50 96 h11 v-11 h11 v11 h11 v11 h-11 v11 h-11 v-11 h-11 Z" fill="#2b294a" />
      <circle cx="252" cy="112" r="10.5" fill="#2b294a" />
      <circle cx="273" cy="93" r="10.5" fill="#2b294a" />
      <rect x="52" y="138" width="17" height="5.5" rx="2.75" fill="#2b294a" transform="rotate(-22 60 141)" />
      <rect x="72" y="138" width="17" height="5.5" rx="2.75" fill="#2b294a" transform="rotate(-22 80 141)" />
    </g>
  ),

  // Two phones from the journal.
  soothe: () => (
    <>
      <Phone id="cv-soothe-b" x={176} y={42} w={88} h={186} src={sootheMorning} rotate={7} />
      <Phone id="cv-soothe-a" x={82} y={24} w={96} h={202} src={sootheEvening} rotate={-5} />
    </>
  ),

  // A paper receipt going in, structured data coming out.
  'receipt-reader': (accent) => (
    <>
      <g className="cv-lift" transform="rotate(-4 96 100)">
        <path d="M56 26 H136 V168 l-8 -7 l-8 7 l-8 -7 l-8 7 l-8 -7 l-8 7 l-8 -7 l-8 7 l-8 -7 l-8 7 Z" fill={CREAM} />
        <rect x="66" y="38" width="44" height="6" rx="3" fill={INK} />
        {[
          [56, 38],
          [68, 30],
          [80, 42],
          [92, 26],
        ].map(([y, w]) => (
          <g key={y}>
            <rect x="66" y={y} width={w} height="4" rx="2" fill="#cdbfa6" />
            <rect x="113" y={y} width="13" height="4" rx="2" fill="#cdbfa6" />
          </g>
        ))}
        <path d="M66 106 H126" stroke={INK} strokeWidth="1" strokeDasharray="3 3" />
        <rect x="66" y="116" width="26" height="6" rx="3" fill={INK} />
        <rect x="104" y="116" width="22" height="6" rx="3" fill={accent} />
      </g>
      <path d="M150 100 H174" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      <path d="M166 91 L176 100 L166 109" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g className="cv-lift">
        <rect x="190" y="42" width="98" height="116" rx="10" fill={INK} />
        <text x="202" y="64" fontFamily="var(--rw-mono)" fontSize="11" fill="#f4e8cd">
          {'{'}
        </text>
        {['store', 'date', 'total'].map((key, k) => (
          <g key={key}>
            <text x="211" y={84 + k * 18} fontFamily="var(--rw-mono)" fontSize="8.5" fill="#e9b89f">
              {`"${key}"`}
            </text>
            <rect x="250" y={78 + k * 18} width={[26, 20, 16][k]} height="4.5" rx="2.25" fill="#f4e8cd" opacity="0.75" />
          </g>
        ))}
        <text x="202" y="144" fontFamily="var(--rw-mono)" fontSize="11" fill="#f4e8cd">
          {'}'}
        </text>
      </g>
    </>
  ),

  // A pitch, a line of defenders and one run that gets behind them.
  xgenius: () => (
    <g className="cv-lift">
      <rect x="34" y="28" width="252" height="144" rx="8" fill="#5f9150" />
      {[70, 142, 214].map((x) => (
        <rect key={x} x={x} y="28" width="36" height="144" fill="#6a9c59" />
      ))}
      <g fill="none" stroke="#fffaee" strokeWidth="1.5" opacity="0.85">
        <rect x="42" y="36" width="236" height="128" />
        <path d="M160 36 V164" />
        <circle cx="160" cy="100" r="20" />
        <rect x="42" y="66" width="34" height="68" />
        <rect x="244" y="66" width="34" height="68" />
      </g>
      <path d="M206 50 L210 152" stroke="#fffaee" strokeWidth="1" strokeDasharray="3 4" opacity="0.55" />
      {[
        [206, 58],
        [209, 88],
        [209, 120],
        [207, 148],
      ].map(([x, y]) => (
        <circle key={y} cx={x} cy={y} r="5.5" fill="#a8553c" stroke="#fffaee" strokeWidth="1" />
      ))}
      <path d="M118 82 L232 104" stroke="#fffaee" strokeWidth="1.2" opacity="0.7" />
      <path d="M154 134 C176 128 196 116 234 106" fill="none" stroke="#ffe9a6" strokeWidth="2.4" strokeDasharray="6 5" strokeLinecap="round" />
      <path d="M225 102 L236 105.5 L229 114" fill="none" stroke="#ffe9a6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="148" cy="136" r="5.5" fill="#fffaee" />
      <circle cx="112" cy="80" r="5.5" fill="#fffaee" />
      <circle cx="120" cy="84" r="2.6" fill={INK} />
    </g>
  ),

  // A phone on a call, and the three patterns it taught.
  'voice-tutor': (accent) => (
    <>
      <g className="cv-lift" transform="rotate(-5 108 110)">
        <rect x="66" y="20" width="86" height="180" rx="14" fill="#1f1b18" />
        <rect x="70" y="24" width="78" height="172" rx="11" fill="#1d4a52" />
        <circle cx="109" cy="72" r="21" fill="#2f6f79" />
        <rect x="104" y="60" width="10" height="17" rx="5" fill="#fffaee" />
        <path d="M99 72 a10 10 0 0 0 20 0 M109 82 v6" fill="none" stroke="#fffaee" strokeWidth="2" strokeLinecap="round" />
        <text x="109" y="112" textAnchor="middle" fontFamily="var(--rw-sans)" fontSize="9" fontWeight="600" fill="#fffaee">
          Design tutor
        </text>
        <text x="109" y="124" textAnchor="middle" fontFamily="var(--rw-mono)" fontSize="6.5" letterSpacing="0.8" fill="#9fc9cc">
          ON CALL
        </text>
        <circle cx="109" cy="164" r="13" fill="#c9553f" />
        <path d="M102 166 q7 -7 14 0" fill="none" stroke="#fffaee" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round">
        <path d="M168 86 a16 16 0 0 1 0 28" opacity="0.85" />
        <path d="M178 76 a28 28 0 0 1 0 48" opacity="0.55" />
        <path d="M188 66 a40 40 0 0 1 0 68" opacity="0.3" />
      </g>
      {['Strategy', 'Composite', 'Observer'].map((name, k) => (
        <g key={name} className="cv-lift">
          <rect x="214" y={56 + k * 32} width="84" height="23" rx="11.5" fill={CREAM} />
          <text x="256" y={71.5 + k * 32} textAnchor="middle" fontFamily="var(--rw-sans)" fontSize="10" fontWeight="500" fill={accent}>
            {name}
          </text>
        </g>
      ))}
    </>
  ),

  // A snapshot of the robot, under the sun that powered it.
  robot: () => (
    <>
      <g stroke="#e9b83f" strokeWidth="2.6" strokeLinecap="round">
        <path d="M274 14 V20 M274 62 V68 M247 41 H253 M295 41 H301 M255 22 L259 26 M289 56 L293 60 M293 22 L289 26 M259 56 L255 60" />
      </g>
      <circle cx="274" cy="41" r="13" fill="#f2c14e" />
      <g className="cv-lift" transform="rotate(-4 152 104)">
        <rect x="66" y="22" width="172" height="168" rx="4" fill={CREAM} />
        <clipPath id="cv-robot">
          <rect x="76" y="32" width="152" height="118" rx="2" />
        </clipPath>
        <image href={robotFront} x="76" y="32" width="152" height="118" preserveAspectRatio="xMidYMid slice" clipPath="url(#cv-robot)" />
        <text x="152" y="175" textAnchor="middle" fontFamily="var(--rw-hand)" fontSize="19" fill="#534a3e">
          where I started, 2021
        </text>
      </g>
    </>
  ),
};

/** The cover on a home page card: the project's own colours, with its picture on top. */
export function Cover({ kind }: { kind: CoverKey }) {
  if (kind === 'island') {
    return (
      <span className="hm-cover is-island">
        <IslandScene compact />
      </span>
    );
  }
  const theme = THEMES[kind];
  return (
    <span className="hm-cover" style={themeStyle(theme)}>
      <span className="pg-backdrop">
        <i className={`is-${theme.motif}`} />
      </span>
      <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {ART[kind]?.(theme.accent)}
      </svg>
    </span>
  );
}
