import { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

/**
 * The island, drawn the way the rest of the page is drawn: one thin ink line,
 * flat colour underneath, and nothing that glows.
 *
 * The scene answers the visitor, and does nothing by itself:
 * - it starts at golden hour, and the sun goes down as the page is scrolled,
 *   so the lamps come on one by one (the foot of the page is the same island
 *   at night);
 * - its layers shift a little with the pointer, which gives it depth;
 * - four landmarks are shortcuts to the work they stand for;
 * - the ball on the plaza can be kicked.
 */

const INK = '#1f1a17';
const CREAM = '#fbf3e4';
const BRICK = '#b8432b';
const LAMP = '#ffe9a6';
const UNLIT = '#8a7a63';
const PANE = '#d9ccb4';

/** Every line in the drawing is this one line. It stays the same weight at any size. */
const line = {
  stroke: INK,
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
} as const;

/** A flat colour that deepens towards dusk as the page is scrolled. */
const dusk = (colour: string, amount = 34): CSSProperties => ({
  fill: `color-mix(in srgb, ${colour}, #46325f calc(var(--dusk, 0) * ${amount}%))`,
});

/** A light, and how far into dusk it comes on (0 is golden hour, 1 is dusk). */
const at = (when: number) => ({ ['--at' as string]: when }) as CSSProperties;

/** The lighthouse, standing on 0,0. It appears at the top of the page and again at the end. */
export function LighthouseArt({ lampClass, lampStyle }: { lampClass: string; lampStyle?: CSSProperties }) {
  return (
    <g>
      <path d="M-11 0L-6 -52H6L11 0Z" fill={CREAM} />
      <path d="M-7.15 -40H7.15L8.02 -31H-8.02Z" fill={BRICK} />
      <path d="M-8.98 -21H8.98L9.94 -11H-9.94Z" fill={BRICK} />
      <path d="M-11 0L-6 -52H6L11 0Z" fill="none" {...line} />
      <rect x="-9" y="-55" width="18" height="3" fill={CREAM} {...line} />
      <rect x="-5" y="-66" width="10" height="11" fill={UNLIT} {...line} />
      <g className={lampClass} style={lampStyle}>
        <rect x="-5" y="-66" width="10" height="11" fill={LAMP} {...line} />
        <path d="M-10 -60.5H-23M-9.5 -65.5L-21 -71M-9.5 -55.5L-21 -50M10 -60.5H23M9.5 -65.5L21 -71M9.5 -55.5L21 -50" fill="none" {...line} strokeWidth={1.25} />
      </g>
      <path d="M0 -55V-66" fill="none" {...line} />
      <path d="M-7 -66L0 -74L7 -66Z" fill={BRICK} {...line} />
      <path d="M0 -74V-78" fill="none" {...line} />
    </g>
  );
}

function Cypress({ x, y, h = 22, w = 5.5 }: { x: number; y: number; h?: number; w?: number }) {
  const d = `M${x} ${y}C${x - w} ${y - h * 0.25} ${x - w * 0.64} ${y - h * 0.8} ${x} ${y - h}C${x + w * 0.64} ${y - h * 0.8} ${x + w} ${y - h * 0.25} ${x} ${y}Z`;
  return <path d={d} style={dusk('#5f7b53', 40)} {...line} />;
}

function Cloud({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 0.055;
  return <path d={`M${x} ${y}q${w / 2} ${-h * 2} ${w} 0q${-w / 2} ${h} ${-w} 0Z`} fill="#fff6e4" opacity="0.6" />;
}

function Lantern({ x, y, order }: { x: number; y: number; order: number }) {
  return (
    <g className="bd-lantern">
      {/* A wide, invisible target, so the lamp is easy to point at. */}
      <rect x={x - 12} y={y - 44} width="24" height="46" fill="transparent" />
      <path d={`M${x} ${y}V${y - 30}M${x - 4} ${y - 30}H${x + 4}`} fill="none" {...line} />
      <circle cx={x} cy={y - 34.5} r="3.8" fill={UNLIT} {...line} />
      {/* Each lamp comes on a moment after the one to its left. */}
      <circle className="bd-lit" style={at(0.28 + order * 0.08)} cx={x} cy={y - 34.5} r="3.8" fill={LAMP} {...line} />
    </g>
  );
}

/** A landmark that leads to the work it stands for. Its name appears when it is pointed at. */
function Spot({ to, label, x, y, children }: { to: string; label: string; x: number; y: number; children: ReactNode }) {
  const width = label.length * 6.5 + 20;
  const go = (event: MouseEvent) => {
    event.preventDefault();
    document.getElementById(to)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <a className="bd-spot" href={`#${to}`} tabIndex={-1} onClick={go}>
      <g className="bd-spot-art">{children}</g>
      <g className="bd-tag">
        <path d={`M${x} ${y + 3}V${y + 13}`} fill="none" {...line} strokeDasharray="3 3" />
        <rect x={x - width / 2} y={y - 19} width={width} height="22" rx="3" fill="#f5eee2" {...line} />
        <text x={x} y={y - 4}>
          {label}
        </text>
      </g>
    </a>
  );
}

// The ridge of the island's hills and the edge of the near ground. Both run past
// the picture's edges, so the layers can shift without showing a gap.
const RIDGE =
  'M-40 178L0 176C60 166 120 158 180 158S300 168 360 168S490 152 556 150S660 142 716 142S820 146 880 152S960 164 1010 164S1090 146 1132 146S1180 150 1200 156L1240 160';
const GROUND = 'M-40 206L0 204C240 184 520 209 760 194S1080 192 1200 200L1240 202';

const LANTERNS = [
  { x: 205, y: 226 },
  { x: 420, y: 232 },
  { x: 640, y: 222 },
  { x: 842, y: 220 },
  { x: 1068, y: 226 },
];

const TUFTS = [
  [84, 220],
  [262, 214],
  [512, 221],
  [716, 210],
  [1118, 214],
  [150, 250],
  [596, 250],
];

const TOWER_WINDOWS = [104, 112, 120, 128, 136, 144].flatMap((y, row) =>
  [549.5, 554.5, 559.5].map((x, col) => ({ x, y, lit: (row + col * 2) % 3 !== 0, when: 0.34 + ((row * 3 + col * 5) % 7) * 0.07 })),
);
const ANNEX_WINDOWS = [129, 137, 145].flatMap((y, row) =>
  [570.5, 575.5].map((x, col) => ({ x, y, lit: !(col === 1 && row === 1), when: 0.42 + ((row * 2 + col * 3) % 5) * 0.08 })),
);

// The ball's flight from the plaza into the stadium.
const KICK = { from: [938, 238], via: [850, 40], to: [716, 137] } as const;
const kickPoint = (t: number) => {
  const u = 1 - t;
  return [
    u * u * KICK.from[0] + 2 * u * t * KICK.via[0] + t * t * KICK.to[0],
    u * u * KICK.from[1] + 2 * u * t * KICK.via[1] + t * t * KICK.to[1],
  ];
};
const KICK_PATH = `M${KICK.from[0]} ${KICK.from[1]}Q${KICK.via[0]} ${KICK.via[1]} ${KICK.to[0]} ${KICK.to[1]}`;

export function BoardScene() {
  const scene = useRef<SVGSVGElement>(null);
  const ball = useRef<SVGGElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const busy = useRef(false);

  // The sun goes down as the scene is scrolled up the screen, and the layers
  // follow the pointer. Both are written as numbers the styles read.
  useEffect(() => {
    const svg = scene.current;
    const hero = svg?.closest<HTMLElement>('.v2-hero');
    if (!svg || !hero) return;

    const page = svg.closest<HTMLElement>('.v2');
    const onScroll = () => {
      const box = svg.getBoundingClientRect();
      // Where the bottom of the picture sits before any scrolling. Dusk is
      // measured from there, or from the bottom of the screen if the picture
      // starts below it, so the page always opens at golden hour.
      const resting = Math.min(window.innerHeight, box.bottom + (page?.scrollTop ?? 0));
      const travelled = (resting - box.bottom) / (box.height * 0.8);
      hero.style.setProperty('--dusk', Math.max(0, Math.min(1, travelled)).toFixed(3));
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    const pointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const onMove = (event: PointerEvent) => {
      if (!pointer.matches) return;
      hero.style.setProperty('--px', ((event.clientX / window.innerWidth - 0.5) * 2).toFixed(3));
    };
    const onLeave = () => hero.style.setProperty('--px', '0');
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);

    return () => {
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Kick the ball: it flies in an arc into the stadium, and the floodlights come on.
  const kick = () => {
    const svg = scene.current;
    if (!svg || !ball.current || busy.current) return;
    busy.current = true;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const celebrate = () => {
      svg.classList.add('is-goal');
      window.setTimeout(() => {
        svg.classList.remove('is-goal');
        busy.current = false;
      }, 1500);
    };
    if (still || !ball.current.animate) {
      celebrate();
      return;
    }
    const steps = 16;
    const frames = Array.from({ length: steps + 1 }, (_, k) => {
      const [x, y] = kickPoint(k / steps);
      const size = 1 - 0.45 * (k / steps);
      return { transform: `translate(${x - KICK.from[0]}px, ${y - KICK.from[1]}px) scale(${size})`, opacity: k === steps ? 0 : 1 };
    });
    const flight = ball.current.animate(frames, { duration: 950, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)' });
    trail.current?.animate(
      [
        { strokeDashoffset: 1, opacity: 1 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.7 },
        { strokeDashoffset: 0, opacity: 0 },
      ],
      { duration: 1500, easing: 'ease-out' },
    );
    flight.onfinish = () => {
      celebrate();
      ball.current?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 900 });
    };
  };

  return (
    <svg ref={scene} className="hm-scene bd-scene" viewBox="0 -140 1200 400" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        {/* The path across the island draws itself once, from left to right. */}
        <mask id="bd-run-mask" maskUnits="userSpaceOnUse" x="-40" y="200" width="1000" height="60">
          <path className="bd-run-reveal" d="M-40 238L0 239C80 245 80 225 300 235C520 245 700 224 846 231C862 232 878 228 902 228" fill="none" stroke="#fff" strokeWidth="16" pathLength={1} />
        </mask>
        <mask id="bd-kick-mask" maskUnits="userSpaceOnUse" x="690" y="20" width="310" height="230">
          <path ref={trail} className="bd-kick-reveal" d={KICK_PATH} fill="none" stroke="#fff" strokeWidth="8" pathLength={1} />
        </mask>
      </defs>

      {/* Sky: thin cloud, a few birds, and the sun, which sets as the page scrolls. */}
      <g className="bd-layer bd-sky-layer">
        <Cloud x={610} y={-58} w={230} />
        <Cloud x={842} y={-6} w={150} />
        <Cloud x={1060} y={-84} w={150} />
        <Cloud x={300} y={62} w={190} />
        <Cloud x={90} y={84} w={130} />
        <path d="M884 -14q4.5 -5 9 0q4.5 -5 9 0M906 -30q3.5 -4 7 0q3.5 -4 7 0M866 -34q3 -3.5 6 0q3 -3.5 6 0" fill="none" {...line} strokeWidth={1.25} opacity="0.75" />
        <g className="bd-sun">
          <circle cx="1000" cy="44" r="50" fill="#fff6dc" opacity="0.5" />
          <circle cx="1000" cy="44" r="30" fill="#fff9e8" />
        </g>
      </g>

      {/* The sea, and other islands on the horizon */}
      <rect x="-40" y="132" width="1280" height="128" style={dusk('#a9c7bb', 46)} />
      <g className="bd-layer bd-far">
        <path d="M-40 132C40 108 150 106 230 119S340 131 392 132Z" style={dusk('#cfa891', 42)} />
        <path d="M566 132C626 117 706 114 768 123S844 131 874 132Z" style={dusk('#cfa891', 42)} />
        <path d="M1076 132C1110 124 1160 120 1240 122V132Z" style={dusk('#cfa891', 42)} />
        <path d="M958 139H1042M972 145H1028M984 151H1016" fill="none" {...line} stroke="#fff9e8" />
        <path d="M398 140H470M318 147H352M494 150H540" fill="none" {...line} stroke="#fff9e8" opacity="0.7" />
        {/* A boat, which sails on as the page scrolls */}
        <g className="bd-boat">
          <path d="M443 138V121L453 136Z" fill={CREAM} {...line} />
          <path d="M434 138H454L451 142.5H437Z" fill={BRICK} {...line} />
        </g>
      </g>

      {/* The island's hills, and what stands on them */}
      <g className="bd-layer bd-mid">
        <path d={`${RIDGE}V262H-40Z`} style={dusk('#b7b983')} />
        <path d={RIDGE} fill="none" {...line} />
        <path d="M40 190C110 174 170 170 230 177M420 178C480 166 530 162 592 166M930 178C990 174 1040 168 1094 161" fill="none" {...line} stroke="#9a9d6a" />

        {/* Cottage */}
        <g>
          <Cypress x={150} y={163} h={24} />
          <rect x="164" y="146" width="24" height="15" fill={CREAM} {...line} />
          <path d="M160 147L176 135L192 147Z" fill={BRICK} {...line} />
          <rect x="173.5" y="151" width="5" height="10" fill={PANE} {...line} strokeWidth={1} />
          <rect className="bd-lit" style={at(0.52)} x="173.5" y="151" width="5" height="10" fill={LAMP} {...line} strokeWidth={1} />
          <Cypress x={201} y={162} h={17} />
        </g>
        <Cypress x={352} y={171} h={17} />
        <Cypress x={364} y={172} h={25} />
        <Cypress x={377} y={171} h={15} />
        <Cypress x={296} y={168} h={20} />
        <Cypress x={310} y={170} h={26} />
        <Cypress x={472} y={160} h={22} />
        <Cypress x={618} y={151} h={24} />
        <Cypress x={806} y={150} h={22} />
        <Cypress x={1070} y={156} h={20} />
        <Cypress x={1083} y={154} h={26} />

        {/* The tower, where I interned */}
        <Spot to="row-receipt-reader" label="Receipt reader" x={563} y={66}>
          <rect x="567" y="122" width="15" height="34" fill={CREAM} {...line} />
          <rect x="545" y="92" width="22" height="64" fill={CREAM} {...line} />
          <rect x="545" y="92" width="22" height="6" fill={BRICK} {...line} />
          <path d="M556 92V80" fill="none" {...line} />
          {[...TOWER_WINDOWS, ...ANNEX_WINDOWS].map((pane) => (
            <g key={`${pane.x}-${pane.y}`}>
              <rect x={pane.x} y={pane.y} width="3" height="4" fill={PANE} />
              {pane.lit ? <rect className="bd-lit" style={at(pane.when)} x={pane.x} y={pane.y} width="3" height="4" fill={LAMP} /> : null}
            </g>
          ))}
        </Spot>

        {/* The stadium, with the pitch marked out inside it */}
        <Spot to="row-updt" label="UPDT" x={716} y={90}>
          <path d="M670 132V109M762 132V109" fill="none" {...line} />
          <rect x="665" y="104" width="10" height="5" fill={UNLIT} {...line} />
          <rect x="757" y="104" width="10" height="5" fill={UNLIT} {...line} />
          <g className="bd-lit bd-flood" style={at(0.46)}>
            <rect x="665" y="104" width="10" height="5" fill={LAMP} {...line} />
            <rect x="757" y="104" width="10" height="5" fill={LAMP} {...line} />
            <path d="M662 112L656 117M678 112L684 117M754 112L748 117M770 112L776 117" fill="none" {...line} strokeWidth={1.1} />
          </g>
          <path d="M662 138V147A54 13 0 0 0 770 147V138Z" fill={CREAM} {...line} />
          <path d="M671 145.5V154.5M686 149V158M701 150.5V159.5M716 151V160M731 150.5V159.5M746 149V158M761 145.5V154.5" fill="none" {...line} strokeWidth={1} />
          <ellipse cx="716" cy="138" rx="54" ry="13" fill={CREAM} {...line} />
          <ellipse cx="716" cy="138.5" rx="40" ry="8.5" style={dusk('#8fa66b', 22)} {...line} />
          <path d="M716 130V147" fill="none" {...line} stroke={CREAM} strokeWidth={1.25} />
          <ellipse cx="716" cy="138.5" rx="8" ry="2.6" fill="none" {...line} stroke={CREAM} strokeWidth={1.25} />
        </Spot>

        {/* The house, where the house game was played */}
        <Spot to="row-pong-baseball" label="Pong Baseball" x={881} y={112}>
          <Cypress x={854} y={157} h={24} />
          <rect x="888" y="128" width="4.5" height="10" fill={CREAM} {...line} />
          <rect x="866" y="140" width="30" height="18" fill={CREAM} {...line} />
          <path d="M862 141L881 126L900 141Z" fill={BRICK} {...line} />
          <rect x="878" y="147" width="6" height="11" fill={PANE} {...line} />
          <rect x="887" y="146" width="5" height="5" fill={PANE} {...line} strokeWidth={1} />
          <g className="bd-lit" style={at(0.4)}>
            <rect x="878" y="147" width="6" height="11" fill={LAMP} {...line} />
            <rect x="887" y="146" width="5" height="5" fill={LAMP} {...line} strokeWidth={1} />
          </g>
          <Cypress x={909} y={159} h={18} />
        </Spot>

        {/* The lighthouse, on the headland. It comes on last. */}
        <Spot to="contact" label="Get in touch" x={1132} y={58}>
          <g transform="translate(1132 152)">
            <LighthouseArt lampClass="bd-lit" lampStyle={at(0.8)} />
          </g>
        </Spot>
      </g>

      {/* Near ground: the plaza, the path and the lanterns */}
      <g className="bd-layer bd-near">
        <path d={`${GROUND}V262H-40Z`} style={dusk('#8fa66b')} />
        <path d={GROUND} fill="none" {...line} />
        {TUFTS.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}l-2.5 -6M${x + 4} ${y}l0.5 -7.5M${x + 8} ${y}l3 -6`} fill="none" {...line} strokeWidth={1.1} opacity="0.55" />
        ))}

        {/* The plaza, marked like a centre circle */}
        <ellipse cx="962" cy="228" rx="104" ry="18" style={dusk('#ead7b0', 30)} {...line} />
        <ellipse cx="962" cy="228" rx="46" ry="8" fill="none" {...line} />
        <path d="M962 210V246" fill="none" {...line} />
        <circle cx="962" cy="228" r="2.2" fill={INK} />

        {/* The path across the island, drawn as a run on a tactics board */}
        <g mask="url(#bd-run-mask)">
          <path
            d="M-40 238L0 239C80 245 80 225 300 235C520 245 700 224 846 231C862 232 878 228 892 228"
            fill="none"
            {...line}
            stroke={BRICK}
            strokeWidth={2.25}
            strokeDasharray="9 7"
          />
          <path d="M889 221L900 228L889 235" fill="none" {...line} stroke={BRICK} strokeWidth={2.25} />
        </g>

        {LANTERNS.map((lantern, order) => (
          <Lantern key={lantern.x} x={lantern.x} y={lantern.y} order={order} />
        ))}

        {/* A flag on the plaza */}
        <path d="M1006 224V194" fill="none" {...line} />
        <path d="M1006 194L1021 199L1006 204Z" fill={BRICK} {...line} />

        {/* The ball. Kick it. */}
        <path d={KICK_PATH} fill="none" {...line} stroke={BRICK} strokeWidth={2} strokeDasharray="6 6" mask="url(#bd-kick-mask)" />
        <g ref={ball} className="bd-ball" onClick={kick}>
          <circle cx={KICK.from[0]} cy={KICK.from[1]} r="15" fill="transparent" />
          <circle cx={KICK.from[0]} cy={KICK.from[1]} r="5.2" fill={CREAM} {...line} />
          <path d={`M${KICK.from[0] - 1.8} ${KICK.from[1] - 0.6}l1.8 -1.5l1.8 1.5l-0.7 2.1h-2.2Z`} fill={INK} />
        </g>
      </g>

      {/* Tall trees at the edge of the picture, closest to the viewer */}
      <g className="bd-layer bd-front">
        <Cypress x={1188} y={272} h={168} w={17} />
        <Cypress x={1212} y={270} h={122} w={13} />
        <Cypress x={98} y={272} h={118} w={13} />
        <path d="M1128 256l-4 -12M1135 256l1 -15M1142 256l5 -11M140 256l-4 -11M147 256l1 -14M154 256l5 -10" fill="none" {...line} opacity="0.7" />
      </g>

      {/* The land rests on the page's paper */}
      <path className="hm-scene-paper" d="M0 251C300 243 800 261 1200 249V261H0Z" />
    </svg>
  );
}

/** The same island after dark, as a strip above the closing band. */
export function BoardHorizon() {
  return (
    <div className="v2-end-horizon" aria-hidden="true">
      <svg className="v2-end-hills" viewBox="0 0 1200 90" preserveAspectRatio="none">
        <path d="M0 58C150 26 300 54 450 40S750 16 900 40S1100 22 1200 44V90H0Z" fill="#4d4038" />
        <path d="M0 58C150 26 300 54 450 40S750 16 900 40S1100 22 1200 44" fill="none" {...line} />
        <path d="M0 78C200 48 380 74 560 58S880 58 1010 66S1150 50 1200 58V90H0Z" fill={INK} />
        <path d="M0 78C200 48 380 74 560 58S880 58 1010 66S1150 50 1200 58" fill="none" {...line} stroke="#f5eee2" opacity="0.5" />
      </svg>
      <svg className="v2-end-light v2-reveal" viewBox="-26 -80 52 82">
        <LighthouseArt lampClass="v2-end-lamp" />
      </svg>
    </div>
  );
}

/** A centre circle, small. The mark beside my name. */
export function CentreMark() {
  return (
    <svg className="bd-centre" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 0.5V15.5" />
    </svg>
  );
}

/** The halfway line with its centre circle. It divides one part of the page from the next. */
export function Halfway() {
  return <div className="bd-half v2-reveal" aria-hidden="true" />;
}
