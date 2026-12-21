import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import detect from './detect.json';
import { BATCH, FRAME_H, FRAME_W, formatError, segmentById, type Landmark } from './data';
import { PITCH_LENGTH, PITCH_WIDTH, THRESHOLDS, gradePairs, pitchPath, type Mat3, type Pair } from './geometry';
import { ReportDoc } from './Report';
import { Scene, Status, type Stage } from './Scene';
import './vision.css';

type Decision = 'accept' | 'redo' | 'limited';

// One frame: boxes from the trained detectors, positions from the pipeline's
// own pitch fit for that frame (graded GOOD).
const PLAYERS = detect.players;
const BALL = detect.ball;
const DETECT_H = detect.H as Mat3;
const BALL_WIDTH = Math.round(BALL.box[2] - BALL.box[0]);

// Two frames the pipeline flagged.
export const DRIFTED = segmentById('s2'); // graded MEDIUM, error over the limit
const COLLAPSED = segmentById('s1'); // graded BAD on coverage alone
export const FIX_LANDMARKS: Landmark[] = DRIFTED.redo ?? [];
const ERROR_LIMIT = THRESHOLDS.good.error;

// The example passes are drawn between real positions from the frame. The
// passes themselves are illustrations: this stage was designed, not built.
const PASSER = PLAYERS[3];
const RECEIVER = PLAYERS[19];
const UNSURE_FROM = PLAYERS[9];
const UNSURE_A = PLAYERS[0];
const UNSURE_B = PLAYERS[1];
const GOAL = { X: PITCH_LENGTH, Y: PITCH_WIDTH / 2 };
const dist = (a: { X: number; Y: number }, b: { X: number; Y: number }) => Math.hypot(a.X - b.X, a.Y - b.Y);
const PASS_LENGTH = dist(PASSER, RECEIVER);
const PASS_GAIN = dist(PASSER, GOAL) - dist(RECEIVER, GOAL);
const UNSURE_GAP = dist(UNSURE_A, UNSURE_B);
const UNSURE_TARGET = { X: (UNSURE_A.X + UNSURE_B.X) / 2, Y: (UNSURE_A.Y + UNSURE_B.Y) / 2 };

const share = (count: number) => Math.round((count / BATCH.total) * 100);
const on = (shown: boolean) => (shown ? 'sc-layer is-on' : 'sc-layer');

export const playerBoxes = PLAYERS.map((p, k) => (
  <rect key={k} className="vt-box" x={p.box[0]} y={p.box[1]} width={p.box[2] - p.box[0]} height={p.box[3] - p.box[1]} />
));
const ballRing = (
  <circle className="vt-ballring" cx={(BALL.box[0] + BALL.box[2]) / 2} cy={(BALL.box[1] + BALL.box[3]) / 2} r={26} />
);

// The flow Vision was designed around, from the video going in to the report
// coming out, and how far each stage got.
const STAGES: Array<{ name: string; stage: Stage }> = [
  { name: 'Upload', stage: 'planned' },
  { name: 'Perception pass', stage: 'built' },
  { name: 'Analyst checks flags', stage: 'prototype' },
  { name: 'Event pass', stage: 'planned' },
  { name: 'Analyst checks events', stage: 'planned' },
  { name: 'Report', stage: 'planned' },
];

// What the coach was to enter with the video.
const SETUP = ['Team colours', 'Goalkeeper colours', 'Squad list', 'Shirt numbers', 'Score', 'Pitch type'];

/** Which stage each sentence of the Vision scene belongs to. */
const AT = [0, 1, 1, 1, 2, 3, 4, 5];

/**
 * Vision from end to end, as it was designed: the video goes in, the report
 * comes out. The strip over the picture is the whole flow, and it shows which
 * stage each sentence is about and whether that stage was built.
 */
export function VisionScene() {
  return (
    <Scene
      id="vision"
      title="Vision, from match video to the coach's report"
      loose={[0, 1, 2, 3, 4, 5, 6, 7]}
      above={(beat) => {
        const at = AT[beat];
        return (
          <div className="vp">
            <ol className="vp-strip" aria-label="The stages of Vision">
              {STAGES.map((s, k) => (
                <li key={s.name} className={`is-${s.stage}${k === at ? ' is-on' : k < at ? ' is-done' : ''}`}>
                  {s.name}
                </li>
              ))}
            </ol>
            <Status stage={STAGES[at].stage} />
          </div>
        );
      }}
      beats={[
        {
          text: <>A coach uploads the match video and enters the basics: team colours, the squad list and the pitch type.</>,
        },
        { text: <>The perception pass finds every player and the ball. Nobody marks them by hand.</> },
        { text: <>It fits the pitch to the painted lines, so each player becomes a position in metres.</> },
        {
          text: <>Then it grades its own fit, so a bad one never reaches the numbers.</>,
          note: (
            <>
              This frame: {detect.pointsUsed} pitch markings matched, {formatError(detect.error)} error.
            </>
          ),
        },
        {
          text: <>An analyst looks only at what it flagged, such as this frame, where the lines have drifted off the paint.</>,
        },
        {
          text: <>The event pass reads a pass from positions over time: who had the ball, where it went and how far.</>,
          note: (
            <>
              An example pass, drawn between real positions from the frame: {PASS_LENGTH.toFixed(1)} m long, and{' '}
              {PASS_GAIN.toFixed(1)} m closer to goal.
            </>
          ),
        },
        {
          text: (
            <>
              Where two players stand {UNSURE_GAP.toFixed(1)} m apart under the ball, it would not guess who received
              it. An analyst checks that event.
            </>
          ),
        },
        {
          text: <>The coach receives a report in place of the hand tagging: the team as a whole, then each player.</>,
          note: <>Its layout follows how clubs review a match. The numbers are an example.</>,
        },
      ]}
    >
      {(beat) =>
        beat === 0 ? (
          <div className="sc-frame sc-swap up-card" key="upload">
            <div className="up-file">
              <span className="up-film" aria-hidden="true" />
              <strong>Match video</strong>
              <span>from the team&apos;s own camera</span>
            </div>
            <ul className="up-fields">
              {SETUP.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </div>
        ) : beat <= 3 ? (
          <div className="sc-frame sc-swap" key="frame">
            <Frame img={detect.img} alt="A match frame with the players, the ball and the pitch lines Vision found drawn on it">
              <g className={on(beat >= 2)}>
                <FitLines H={DETECT_H} tone="machine" />
              </g>
              {playerBoxes}
              {ballRing}
            </Frame>
            <div className={`sc-inset is-right ${on(beat === 2)}`}>
              <PitchMap small label="Top-down pitch with a dot for each player found in the frame" />
              <span>The same moment, from above</span>
            </div>
            <span className={`sc-badge is-good ${on(beat === 3)}`}>Fit graded {detect.status.toLowerCase()}</span>
          </div>
        ) : beat === 4 ? (
          <div className="sc-frame sc-swap" key="held">
            <Frame img={DRIFTED.img} alt="A frame where the fitted pitch lines have drifted off the painted lines">
              <FitLines H={DRIFTED.H} tone="machine" />
            </Frame>
            <span className="sc-badge is-held">Held for a person</span>
          </div>
        ) : beat <= 6 ? (
          <div className="sc-frame sc-swap" key="map">
            <div className="vt-mapstage">
              <PitchMap label="Top-down pitch with the players found in the frame and an example pass">
                <g className={on(beat === 5)}>
                  <line className="vt-pass" x1={PASSER.X} y1={PASSER.Y} x2={RECEIVER.X} y2={RECEIVER.Y} markerEnd="url(#vt-arrow)" />
                  <circle className="vt-halo" cx={PASSER.X} cy={PASSER.Y} r={2.6} />
                  <circle className="vt-halo" cx={RECEIVER.X} cy={RECEIVER.Y} r={2.6} />
                </g>
                <g className={on(beat === 6)}>
                  <line
                    className="vt-pass vt-pass-unsure"
                    x1={UNSURE_FROM.X}
                    y1={UNSURE_FROM.Y}
                    x2={UNSURE_TARGET.X}
                    y2={UNSURE_TARGET.Y - 3.4}
                    markerEnd="url(#vt-arrow-unsure)"
                  />
                  <circle className="vt-halo" cx={UNSURE_FROM.X} cy={UNSURE_FROM.Y} r={2.6} />
                  <circle className="vt-halo vt-halo-unsure" cx={UNSURE_A.X} cy={UNSURE_A.Y} r={2.6} />
                  <circle className="vt-halo vt-halo-unsure" cx={UNSURE_B.X} cy={UNSURE_B.Y} r={2.6} />
                </g>
              </PitchMap>
            </div>
          </div>
        ) : (
          <div className="sc-frame sc-swap sc-doc" key="report">
            <ReportDoc view="team" />
          </div>
        )
      }
    </Scene>
  );
}

/** Hard part one: the ball. */
export function BallScene() {
  return (
    <Scene
      id="ball"
      title="The ball took a month"
      beats={[
        {
          text: (
            <>
              The ball is about {BALL_WIDTH} pixels wide. The first model, trained to find players and ball together,
              never found it.
            </>
          ),
        },
        {
          text: (
            <>
              I was stuck for about a month, copying approaches other people had published. None of them found the ball
              in our footage.
            </>
          ),
        },
        {
          text: <>What worked was a second model, trained only on the ball, at twice the resolution.</>,
          note: <>Ball detection reached an mAP50 of 0.42 across 24 clips and 480 frames.</>,
        },
      ]}
    >
      {(beat) => (
        <div className="sc-frame">
          <Frame img={detect.img} alt="The match frame with a ring around the ball, found by a second model">
            {playerBoxes}
            <g className={on(beat >= 2)}>{ballRing}</g>
          </Frame>
          <figure className="sc-inset is-left">
            <img src={detect.ballImg} alt="Close-up of the ball" width={192} height={144} />
            <figcaption>The ball, enlarged</figcaption>
          </figure>
          <ol className={`sc-weeks ${on(beat === 1)}`} aria-hidden="true">
            {[1, 2, 3, 4].map((week) => (
              <li key={week}>
                Week {week} <span>no ball</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Scene>
  );
}

/** Hard part two: knowing when a pitch fit can be trusted. */
export function TrustScene() {
  return (
    <Scene
      id="trust"
      title="A fit can be wrong while its error looks fine"
      loose={[1, 2]}
      beats={[
        {
          text: (
            <>
              Every position depends on the pitch fit. Here the error is inside the limit, yet the pitch has collapsed
              into the middle of the picture.
            </>
          ),
        },
        { text: <>So every fit gets three checks before any number from it is used. The third one catches this.</> },
        {
          text: (
            <>
              Across {BATCH.total.toLocaleString('en-US')} frames, {share(BATCH.good)}% were cleared for exact stats and{' '}
              {share(BATCH.bad + BATCH.failed)}% were held back for a person.
            </>
          ),
          note: <>The average error across them was 1.4 m on the pitch.</>,
        },
      ]}
    >
      {(beat) => (
        <div className="sc-frame">
          <Frame img={COLLAPSED.img} alt="A frame where the fitted pitch has collapsed into the middle of the picture">
            <FitLines H={COLLAPSED.H} tone="machine" />
            {COLLAPSED.keypoints.map((p) => (
              <circle key={p.name} className="vr-dot" cx={p.x} cy={p.y} r={9} />
            ))}
          </Frame>
          <div className="sc-cards">
          <div className={`sc-card ${on(beat === 1)}`}>
            <ul className="vt-checks">
              <CheckRow ok title="Enough markings matched" detail={`${COLLAPSED.pointsUsed} found, ${THRESHOLDS.good.points} needed`} />
              <CheckRow ok title="Error inside the limit" detail={`${formatError(COLLAPSED.error)}, limit ${ERROR_LIMIT.toFixed(1)} m`} />
              <CheckRow
                ok={false}
                title="Markings spread across the frame"
                detail={`${COLLAPSED.spread.toFixed(2)} out of 1, ${THRESHOLDS.good.spread.toFixed(2)} needed`}
              />
            </ul>
          </div>
          <div className={`sc-card ${on(beat === 2)}`}>
            <BatchBar />
          </div>
          </div>
        </div>
      )}
    </Scene>
  );
}

/** Hard part three: what happens to a frame the checks hold back. This one can be operated. */
export function ReviewScene() {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [placed, setPlaced] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  // The Redo decision replays the six hand-labelled points and refits from them.
  const redoFit = useMemo(() => {
    const pairs: Pair[] = FIX_LANDMARKS.slice(0, placed).map((l) => ({ x: l.x, y: l.y, X: l.X, Y: l.Y }));
    return gradePairs(pairs, FRAME_W, FRAME_H);
  }, [placed]);

  const decide = (next: Decision) => {
    clearTimers();
    setDecision(next);
    setPlaced(0);
    if (next === 'redo') {
      FIX_LANDMARKS.forEach((_, k) => {
        timers.current.push(window.setTimeout(() => setPlaced(k + 1), 220 * (k + 1)));
      });
    }
  };
  const start = useRef(decide);
  start.current = decide;

  // The first time this scene fills the screen, Redo plays by itself.
  useEffect(() => {
    const box = document.querySelector('#review .sc-stage');
    if (!box) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        watch.disconnect();
        start.current('redo');
      },
      { threshold: 0.9 },
    );
    watch.observe(box);
    return () => watch.disconnect();
  }, []);

  const redoDone = decision === 'redo' && placed >= FIX_LANDMARKS.length;
  const outcome =
    decision === 'accept'
      ? { tone: 'is-approx', text: 'Accept: the coach receives approximate zones, and nothing from this frame in exact metres.' }
      : decision === 'limited'
        ? { tone: 'is-limited', text: 'Mark limited: the fit is thrown away. The coach receives the clip, with no positions.' }
        : redoDone
          ? {
              tone: 'is-exact',
              text: `Redo: six hand-placed points refit the pitch. The error falls from ${formatError(DRIFTED.error)} to ${formatError(redoFit?.error ?? null)}, and the coach receives exact stats.`,
            }
          : { tone: '', text: `Redo: marking six points by hand. ${placed} of ${FIX_LANDMARKS.length} placed.` };

  return (
    <Scene
      id="review"
      title={
        <>
          When it is unsure, a person decides <Status stage="prototype" />
        </>
      }
      beats={[
        {
          text: (
            <>
              Here the lines have drifted off the paint. Vision measured its own error at {formatError(DRIFTED.error)},
              over its {ERROR_LIMIT.toFixed(1)} m limit, and held the frame for an analyst. Try the three choices.
            </>
          ),
        },
      ]}
      controls={() => (
        <>
          <Segmented
            label="Analyst decision"
            value={decision ?? ''}
            options={[
              { value: 'accept', label: 'Accept' },
              { value: 'redo', label: 'Redo' },
              { value: 'limited', label: 'Mark limited' },
            ]}
            onChange={(v) => decide(v as Decision)}
          />
          <p className={`sc-outcome ${outcome.tone}`} aria-live="polite">
            {outcome.text}
          </p>
        </>
      )}
    >
      {() => (
        <div className="sc-frame">
          <Frame img={DRIFTED.img} alt="A held frame, showing the result of the chosen decision">
            {decision === 'limited' ? null : decision === 'redo' ? (
              <>
                <FitLines H={placed >= 4 ? redoFit?.H ?? null : DRIFTED.H} tone={placed >= 4 ? 'analyst' : 'machine'} />
                {FIX_LANDMARKS.slice(0, placed).map((l) => (
                  <circle key={l.name} className="vr-dot vr-dot-analyst" cx={l.x} cy={l.y} r={9} />
                ))}
              </>
            ) : (
              <FitLines H={DRIFTED.H} tone="machine" />
            )}
          </Frame>
        </div>
      )}
    </Scene>
  );
}

/** Where it was heading: one dataset of our own behind both tools. */
export function HeadingScene() {
  return (
    <Scene
      id="heading"
      tall
      title={
        <>
          Where it was heading <Status stage="planned" />
        </>
      }
      beats={[
        {
          text: (
            <>
              ScoutPro ran on stats bought from Wyscout. Vision ran on the team&apos;s own video. Nothing passed between
              them.
            </>
          ),
        },
        {
          text: (
            <>
              Our goal was to collect the data in house. Every match Vision processed would add to a dataset UPDT
              owned, so ScoutPro would no longer depend on Wyscout.
            </>
          ),
        },
      ]}
    >
      {(beat) => (
        <div className="sc-frame sc-plan">
          <PlanDiagram joined={beat >= 1} />
        </div>
      )}
    </Scene>
  );
}

/** The two tools and where their data came from. In the plan, one dataset of UPDT's own sits between them. */
function PlanDiagram({ joined }: { joined: boolean }) {
  return (
    <div className="pl-stage">
      <div className="pl-lane">
        <span className="pl-when">Before the match</span>
        <div className="pl-flow">
          <span className={`pl-box${joined ? ' is-faded' : ''}`}>
            <strong>Wyscout export</strong>
            <span>Stats bought from a provider</span>
          </span>
          <span className="pl-arrow" aria-hidden="true" />
          <span className="pl-box is-product">
            <strong>ScoutPro</strong>
            <span>Opponent prep and recruiting</span>
          </span>
        </div>
      </div>

      <div className={`pl-link${joined ? ' is-on' : ''}`}>
        <span className="pl-link-line" aria-hidden="true" />
        <span className="pl-box is-dataset">
          <strong>UPDT&apos;s own dataset</strong>
          <span>Every match adds its events</span>
        </span>
        <span className="pl-link-line" aria-hidden="true" />
      </div>

      <div className="pl-lane">
        <span className="pl-when">After the match</span>
        <div className="pl-flow">
          <span className="pl-box">
            <strong>Match video</strong>
            <span>From the team&apos;s own camera</span>
          </span>
          <span className="pl-arrow" aria-hidden="true" />
          <span className="pl-box is-product">
            <strong>Vision</strong>
            <span>Events and a post-match report</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function Frame({ img, alt, children }: { img: string; alt: string; children?: ReactNode }) {
  return (
    <div className="vr-frame">
      <img src={img} alt={alt} width={1280} height={720} />
      <svg viewBox={`0 0 ${FRAME_W} ${FRAME_H}`} preserveAspectRatio="none" aria-hidden="true">
        {children}
      </svg>
    </div>
  );
}

function FitLines({ H, tone }: { H: Mat3 | null; tone: 'machine' | 'analyst' }) {
  const d = useMemo(() => (H ? pitchPath(H, FRAME_W, FRAME_H) : ''), [H]);
  if (!d) return null;
  return (
    <>
      <path className="vr-fit-shadow" d={d} />
      <path className={`vr-fit vr-fit-${tone}`} d={d} />
    </>
  );
}

/** A football pitch seen from above, in metres. Whatever is passed in is drawn on it. */
export function Pitch({ small = false, label, children }: { small?: boolean; label: string; children?: ReactNode }) {
  return (
    <svg
      className={`vt-map${small ? ' is-small' : ''}`}
      viewBox={`-4 -4 ${PITCH_LENGTH + 8} ${PITCH_WIDTH + 8}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <marker id="vt-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#ffe14a" />
        </marker>
        <marker id="vt-arrow-unsure" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#ffb199" />
        </marker>
      </defs>
      <g className="vt-map-lines">
        <rect x={0} y={0} width={PITCH_LENGTH} height={PITCH_WIDTH} />
        <line x1={60} y1={0} x2={60} y2={PITCH_WIDTH} />
        <circle cx={60} cy={35} r={9.15} />
        <rect x={0} y={14.5} width={20.15} height={41} />
        <rect x={99.85} y={14.5} width={20.15} height={41} />
        <rect x={0} y={25.84} width={5.5} height={18.32} />
        <rect x={114.5} y={25.84} width={5.5} height={18.32} />
      </g>
      {children}
    </svg>
  );
}

/** The pitch with the players and ball from the detection frame. */
function PitchMap({ small = false, label, children }: { small?: boolean; label: string; children?: ReactNode }) {
  return (
    <Pitch small={small} label={label}>
      {children}
      {PLAYERS.map((p, k) => (
        <circle key={k} className="vt-player" cx={p.X} cy={p.Y} r={small ? 1.7 : 1.25} />
      ))}
      <circle className="vt-ball" cx={BALL.X} cy={BALL.Y} r={small ? 1.3 : 0.95} />
    </Pitch>
  );
}

export function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="vt-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={o.value === value ? 'is-on' : ''}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function CheckRow({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <li className={ok ? 'is-ok' : 'is-fail'}>
      <span className="vt-check-icon" aria-hidden="true">
        {ok ? '✓' : '✕'}
      </span>
      <span>
        <strong>{title}</strong>
        <span>
          {ok ? 'Passed' : 'Failed'}: {detail}
        </span>
      </span>
    </li>
  );
}

export function BatchBar() {
  const held = BATCH.bad + BATCH.failed;
  const rows = [
    { key: 'exact', count: BATCH.good, label: 'Cleared for exact stats' },
    { key: 'approx', count: BATCH.medium, label: 'Approximate zones only' },
    { key: 'limited', count: held, label: 'Held back for a person' },
  ];
  return (
    <div className="vt-batch">
      <p className="vt-batch-title">Across all {BATCH.total.toLocaleString('en-US')} frames Vision graded</p>
      <div className="vt-batch-bar" aria-hidden="true">
        {rows.map((r) => (
          <span key={r.key} className={`vr-outcome-${r.key}`} style={{ flexGrow: r.count }} />
        ))}
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.key}>
            <span className={`vt-batch-swatch vr-outcome-${r.key}`} aria-hidden="true" />
            <span>{r.label}</span>
            <strong>
              {r.count.toLocaleString('en-US')} ({Math.round((r.count / BATCH.total) * 100)}%)
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
