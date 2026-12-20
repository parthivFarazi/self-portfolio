import { useEffect, useState } from 'react';
import type { PanelProps } from './UPDTPanel';

// The Callbox — a Dialogflow CX voice tutor for OO design patterns.
//
// Every other project panel can point at a repo, a demo, or a screenshot.
// This one can't: the artifact was a phone number, and the gateway is no
// longer provisioned. So the panel carries the demo itself — the centrepiece
// is a replayed call that shows the routing decisions in the margin, because
// the routing IS the engineering here.
//
// Styled as a telephone-company service card: warm stock, red and brass,
// deliberately papery against the deck's darker analytics panels.

const INK = '#2e2118';
const CARD = '#fffaf0';
const CREAM = '#f6ead2';
const RED = '#b8443c';
const RED_DARK = '#8e3029';
const BRASS = '#9a7b2e';
const MUTED = 'rgba(46,33,24,.58)';
const FAINT = 'rgba(46,33,24,.42)';
const RULE = 'rgba(46,33,24,.14)';

const MONO = 'var(--rw-mono)';
const SERIF = 'var(--rw-serif)';
const SANS = 'var(--rw-sans, system-ui)';

interface Turn {
  who: 'agent' | 'caller';
  /** Which CX page the agent is on when this turn happens. */
  page: string;
  text: string;
  /** Margin annotation — the routing decision this turn demonstrates. */
  note?: string;
}

// Reconstructed from the described page design, not a verbatim capture. The
// sequence is chosen to exercise all three routing behaviours: entry
// fulfilment, a page-scoped follow-up, and a cross-page jump.
const TRANSCRIPT: Turn[] = [
  {
    who: 'agent',
    page: 'Start',
    text: 'I can walk you through three design patterns: Strategy, Composite, or Observer. Which would you like?',
  },
  {
    who: 'caller',
    page: 'Start',
    text: 'Observer, please.',
    note: 'Start Page intent → Observer page.',
  },
  {
    who: 'agent',
    page: 'Observer',
    text: 'Observer lets one object tell many others that something changed. Think of a subscription — the subject announces, and every subscriber hears it. Example, when to use it, or why it helps?',
    note: 'Entry fulfilment: teach, then offer exactly three ways forward.',
  },
  {
    who: 'caller',
    page: 'Observer',
    text: 'Can you give me an example?',
    note: 'Ambiguous on its own — page scoping resolves it to Observer.',
  },
  {
    who: 'agent',
    page: 'Observer',
    text: 'A notification system. One post goes up, every follower gets alerted — the post never keeps a list of who to call.',
  },
  {
    who: 'caller',
    page: 'Observer',
    text: 'What about composite?',
    note: 'Cross-page route — no restart, no menu.',
  },
  {
    who: 'agent',
    page: 'Composite',
    text: 'Composite treats one thing and a group the same way. A file and a folder both answer “how big are you?” — the folder just asks its children first.',
  },
];

const PAGES = [
  { key: 'Strategy', blurb: 'Interchangeable behaviours', ex: 'payment methods · sorting' },
  { key: 'Composite', blurb: 'Part and whole, treated alike', ex: 'file systems · nested UI' },
  { key: 'Observer', blurb: 'Many react when one changes', ex: 'subscriptions · notifications' },
];

const STEP_MS = 2600;

export function CallboxPanel({ width = 900, height = 1030 }: PanelProps) {
  const [step, setStep] = useState(0);

  // Timer rather than rAF: this panel is rendered inside a dialog whose frame
  // loop can be suspended, and the transcript still needs to advance. The full
  // transcript is always in the DOM regardless — the playhead only changes
  // emphasis, so a frozen or reduced-motion panel still reads completely.
  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setStep(TRANSCRIPT.length - 1);
      return;
    }
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % TRANSCRIPT.length);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, []);

  const currentPage = TRANSCRIPT[step].page;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(168deg, ${CARD} 0%, ${CREAM} 100%)`,
        fontFamily: SANS,
        color: INK,
        display: 'flex',
        flexDirection: 'column',
        padding: '30px 34px 26px',
      }}
    >
      {/* Card edge tint + perforation strip, so it reads as printed stock */}
      <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 1px ${RULE}, inset 0 6px 0 ${RED}` }} />
      <div
        style={{
          position: 'absolute', top: 0, bottom: 0, left: 16, width: 1,
          background: `repeating-linear-gradient(180deg, ${RULE} 0 6px, transparent 6px 12px)`,
        }}
      />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header style={{ position: 'relative', marginBottom: 14 }}>
        <div style={{ font: `10.5px ${MONO}`, letterSpacing: '.16em', textTransform: 'uppercase', color: MUTED }}>
          Conversational AI · Dialogflow CX · May 2025
        </div>
        <h1 style={{ font: `italic 40px/1.04 ${SERIF}`, margin: '6px 0 4px', color: INK }}>
          No screen. Just a voice.
        </h1>
        <div style={{ font: `16px/1.5 ${SANS}`, color: 'rgba(46,33,24,.62)', maxWidth: '62ch' }}>
          A design-patterns tutor you learned from by calling a phone number.
        </div>
      </header>

      {/* ── Call status strip ───────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 14,
          padding: '9px 14px', marginBottom: 16,
          background: 'rgba(184,68,60,.07)',
          border: `1px solid rgba(184,68,60,.28)`,
          borderRadius: 3,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, font: `600 10.5px ${MONO}`, letterSpacing: '.14em', color: RED_DARK }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: RED }} />
          ON CALL
        </span>
        <span style={{ font: `11px ${MONO}`, color: FAINT, letterSpacing: '.1em' }}>
          CONVERSATIONAL PHONE GATEWAY
        </span>
        <span style={{ marginLeft: 'auto', font: `11px ${MONO}`, color: MUTED }}>
          page ·{' '}
          <strong style={{ color: RED_DARK, fontWeight: 600 }}>{currentPage}</strong>
        </span>
      </div>

      {/* ── The call ────────────────────────────────────────────────────── */}
      <SectionLabel>The call</SectionLabel>
      <div
        style={{
          flex: 1, minHeight: 0, position: 'relative',
          background: 'rgba(255,255,255,.55)',
          border: `1px solid ${RULE}`,
          borderLeft: `3px solid ${RED}`,
          padding: '14px 16px 12px',
          display: 'flex', flexDirection: 'column', gap: 9,
          // Hard guard. Without this a copy edit that runs one line long
          // silently spills the last turn out over the flow graph below,
          // and the outer panel's overflow:hidden hides it from scrollHeight.
          overflow: 'hidden',
        }}
      >
        {TRANSCRIPT.map((turn, i) => (
          <TurnRow key={i} turn={turn} active={i === step} past={i < step} />
        ))}
        <div style={{ marginTop: 'auto', paddingTop: 8, font: `10px ${MONO}`, color: FAINT, letterSpacing: '.06em' }}>
          Reconstructed from the page design — not a verbatim recording.
        </div>
      </div>

      {/* ── Flow graph ──────────────────────────────────────────────────── */}
      <div style={{ marginTop: 16 }}>
        <SectionLabel>The flow</SectionLabel>
        <FlowGraph active={currentPage} />
      </div>

      {/* ── Written for the ear + stats ─────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.92fr 1fr', gap: 16, marginTop: 14, alignItems: 'stretch' }}>
        <div style={{
          border: `1px solid ${RULE}`, borderTop: `2px solid ${BRASS}`,
          padding: '11px 13px', background: 'rgba(255,255,255,.5)',
          // Centred rather than top-aligned: the box stretches to match the
          // stat block beside it, and hugging the top left a dead cream slab
          // under the last row.
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
        }}>
          <div style={{ font: `600 9.5px ${MONO}`, letterSpacing: '.18em', textTransform: 'uppercase', color: BRASS, marginBottom: 7 }}>
            Why each pattern owns a page
          </div>
          <div style={{ font: `italic 13.5px/1.45 ${SANS}`, color: INK }}>
            “Can you give me an example?” — of what?
          </div>
          <div style={{ marginTop: 9, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '58px 1fr', gap: 9, alignItems: 'baseline' }}>
              <span style={{ font: `600 9px ${MONO}`, letterSpacing: '.14em', color: FAINT }}>FLAT</span>
              <span style={{ font: `13.5px/1.4 ${SANS}`, color: FAINT }}>
                guesses whichever pattern came up last
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '58px 1fr', gap: 9, alignItems: 'baseline' }}>
              <span style={{ font: `600 9px ${MONO}`, letterSpacing: '.14em', color: RED_DARK }}>SCOPED</span>
              <span style={{ font: `13.5px/1.4 ${SANS}`, color: INK }}>
                can only mean the page the caller is on
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 12 }}>
          <Stat n="4" k="CX pages" />
          <Stat n="9" k="follow-up intents" />
          <Stat n="~100" k="training phrases" />
          <Stat n="3" k="patterns taught" />
        </div>
      </div>
    </div>
  );
}

// ── Subcomponents ──────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ font: `600 9.5px ${MONO}`, letterSpacing: '.2em', textTransform: 'uppercase', color: MUTED, marginBottom: 7 }}>
      {children}
    </div>
  );
}

function TurnRow({ turn, active, past }: { turn: Turn; active: boolean; past: boolean }) {
  const isAgent = turn.who === 'agent';
  // Everything stays legible; the playhead only shifts emphasis.
  const opacity = active ? 1 : past ? 0.9 : 0.5;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '54px 1fr', gap: 10, opacity, transition: 'opacity .5s ease' }}>
      <div
        style={{
          font: `600 9px ${MONO}`, letterSpacing: '.12em', textTransform: 'uppercase',
          color: isAgent ? RED_DARK : BRASS, paddingTop: 3, textAlign: 'right',
        }}
      >
        {isAgent ? 'Tutor' : 'Caller'}
      </div>
      <div>
        <div
          style={{
            font: `${isAgent ? '13.5px' : 'italic 13.5px'}/1.48 ${SANS}`,
            color: isAgent ? 'rgba(46,33,24,.88)' : INK,
            background: active ? 'rgba(184,68,60,.08)' : 'transparent',
            boxShadow: active ? `inset 3px 0 0 ${RED}` : 'none',
            padding: active ? '3px 8px 3px 9px' : '3px 0',
            marginLeft: active ? -9 : 0,
            transition: 'background .4s ease',
          }}
        >
          {turn.text}
        </div>
        {turn.note && (
          <div style={{ display: 'flex', gap: 6, marginTop: 3, font: `11px/1.42 ${MONO}`, color: FAINT }}>
            <span style={{ color: RED, flexShrink: 0 }}>↳</span>
            <span>{turn.note}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Start Page fanning out to three pattern pages, with the lateral edges that
 *  let a caller switch topic mid-call. */
function FlowGraph({ active }: { active: string }) {
  const nodes = [
    { key: 'Strategy', x: 26 },
    { key: 'Composite', x: 316 },
    { key: 'Observer', x: 606 },
  ];
  const NW = 200;
  const NY = 104;
  const startActive = active === 'Start';
  return (
    <svg viewBox="0 0 832 204" width="100%" style={{ display: 'block' }} role="img" aria-label="Dialogflow CX page graph: a start page routing to Strategy, Composite and Observer pages, which also route directly to each other">
      {/* Start Page */}
      <rect
        x={316} y={6} width={NW} height={38} rx={3}
        fill={startActive ? 'rgba(184,68,60,.12)' : 'rgba(255,255,255,.6)'}
        stroke={startActive ? RED : RULE}
        strokeWidth={startActive ? 1.6 : 1}
      />
      <text x={416} y={30} textAnchor="middle" fontFamily="var(--rw-mono)" fontSize="11.5" fontWeight="600" fill={startActive ? RED_DARK : INK} letterSpacing="1.4">
        START PAGE
      </text>

      {/* Start → each pattern page */}
      {nodes.map((n) => (
        <path
          key={`e${n.key}`}
          d={`M416 44 V 74 H ${n.x + NW / 2} V ${NY}`}
          fill="none"
          stroke={RULE}
          strokeWidth={1.2}
        />
      ))}

      {/* Lateral edges — the cross-page jumps. The long arc dips to y≈170,
          clear of the caption baseline at 199. */}
      <path d="M226 129 H 316" fill="none" stroke={RED} strokeWidth={1.3} strokeDasharray="4 3" opacity=".75" />
      <path d="M516 129 H 606" fill="none" stroke={RED} strokeWidth={1.3} strokeDasharray="4 3" opacity=".75" />
      <path d="M126 154 Q 416 186 706 154" fill="none" stroke={RED} strokeWidth={1.3} strokeDasharray="4 3" opacity=".55" />

      {nodes.map((n) => {
        const on = active === n.key;
        const meta = PAGES.find((p) => p.key === n.key)!;
        return (
          <g key={n.key}>
            <rect
              x={n.x} y={NY} width={NW} height={50} rx={3}
              fill={on ? 'rgba(184,68,60,.12)' : 'rgba(255,255,255,.6)'}
              stroke={on ? RED : RULE}
              strokeWidth={on ? 1.6 : 1}
            />
            <text x={n.x + NW / 2} y={NY + 20} textAnchor="middle" fontFamily="var(--rw-mono)" fontSize="11" fontWeight="600" fill={on ? RED_DARK : INK} letterSpacing="1.2">
              {n.key.toUpperCase()}
            </text>
            <text x={n.x + NW / 2} y={NY + 36} textAnchor="middle" fontFamily="var(--rw-sans, system-ui)" fontSize="10.5" fill="rgba(46,33,24,.55)">
              {meta.ex}
            </text>
            {/* example · use case · benefits */}
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={n.x + NW / 2 - 9 + i * 9} cy={NY + 45} r={2.2} fill={on ? RED : 'rgba(46,33,24,.24)'} />
            ))}
          </g>
        );
      })}

      <text x={416} y={199} textAnchor="middle" fontFamily="var(--rw-mono)" fontSize="9.5" fill={FAINT} letterSpacing="1">
        dashed = switch topic mid-call · dots = example / use case / benefits
      </text>
    </svg>
  );
}

function Stat({ n, k }: { n: string; k: string }) {
  return (
    <div
      style={{
        borderLeft: `3px solid ${RED}`,
        paddingLeft: 12,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div style={{ font: `600 36px/1 ${SERIF}`, color: INK, letterSpacing: '-.01em' }}>{n}</div>
      <div style={{ font: `9.5px ${MONO}`, letterSpacing: '.13em', textTransform: 'uppercase', color: MUTED, marginTop: 6 }}>
        {k}
      </div>
    </div>
  );
}
