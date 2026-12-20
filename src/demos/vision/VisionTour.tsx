import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import detect from './detect.json';
import { BATCH, FRAME_H, FRAME_W, formatError, segmentById, type Landmark } from './data';
import { PITCH_LENGTH, PITCH_WIDTH, THRESHOLDS, gradePairs, pitchPath, type Mat3, type Pair } from './geometry';
import { ReportDoc } from './Report';
import { Scrolly, type Step } from './Scrolly';
import './vision.css';

type Decision = 'accept' | 'redo' | 'limited';

// Steps 1 and 2 use one frame: boxes from the trained detectors, positions from
// the pipeline's own pitch fit for that frame (graded GOOD).
const PLAYERS = detect.players;
const BALL = detect.ball;
const DETECT_H = detect.H as Mat3;

// Steps 4 and 5 use two frames the pipeline flagged.
const DRIFTED = segmentById('s2'); // graded MEDIUM, error over the limit
const COLLAPSED = segmentById('s1'); // graded BAD on coverage alone
const FIX_LANDMARKS: Landmark[] = DRIFTED.redo ?? [];
const ERROR_LIMIT = THRESHOLDS.good.error;

// Step 3 draws example passes between real positions from the frame. The
// passes themselves are illustrations: the event engine was designed, not built.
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

const REVIEW_STEP = 'review';

export function VisionTour() {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [placed, setPlaced] = useState(0);
  const [reportView, setReportView] = useState<'team' | 'players'>('team');
  const timers = useRef<number[]>([]);
  const shownRedo = useRef(false);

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

  const redoDone = decision === 'redo' && placed >= FIX_LANDMARKS.length;

  const boxes = PLAYERS.map((p, k) => (
    <rect key={k} className="vt-box" x={p.box[0]} y={p.box[1]} width={p.box[2] - p.box[0]} height={p.box[3] - p.box[1]} />
  ));

  const eventsNote = (
    <p className="vr-note">
      This stage was designed and not built. The rules are written, the positions on the map are real, and the passes
      are examples drawn to show the rules.
    </p>
  );

  const steps: Step[] = [
    {
      id: 'detect',
      hold: 'frame',
      stage: (
        <Frame img={detect.img} alt="A match frame with a box around every player Vision found">
          {boxes}
        </Frame>
      ),
      side: (
        <>
          <h3>It finds the players</h3>
          <p>
            Each yellow box is a person Vision found in this frame. There are {PLAYERS.length}, and nobody marked them
            by hand.
          </p>
          <p>
            The ball is harder. It is a few pixels wide, and the first model, trained to find players and ball
            together, never found it.
          </p>
        </>
      ),
    },
    {
      id: 'ball',
      hold: 'frame',
      stage: (
        <Frame img={detect.img} alt="The same frame with a ring around the ball, found by a second model">
          {boxes}
          <circle className="vt-ballring" cx={(BALL.box[0] + BALL.box[2]) / 2} cy={(BALL.box[1] + BALL.box[3]) / 2} r={26} />
        </Frame>
      ),
      side: (
        <>
          <h3>The ball needed its own model</h3>
          <p>
            A second model, trained only on the ball at twice the resolution, finds it. Two small models with one job
            each did what one model could not.
          </p>
          <figure className="vt-inset">
            <img src={detect.ballImg} alt="Close-up of the ball as found by the second model" width={192} height={144} />
            <figcaption>The ball, enlarged. It is about 13 pixels wide in the frame.</figcaption>
          </figure>
        </>
      ),
    },
    {
      id: 'locate',
      hold: 'frame',
      stage: (
        <Frame img={detect.img} alt="The same frame with the pitch lines Vision fitted and a dot at each player's feet">
          <FitLines H={DETECT_H} tone="machine" />
          {PLAYERS.map((p, k) => (
            <circle key={k} className="vt-foot" cx={(p.box[0] + p.box[2]) / 2} cy={p.box[3]} r={8} />
          ))}
        </Frame>
      ),
      side: (
        <>
          <h3>It places them on the pitch</h3>
          <p>
            A box in a video is not a position. Vision finds the painted lines, fits the pitch to them, and turns each
            player into a spot measured in metres.
          </p>
          <PitchMap small label="Top-down pitch with a dot for each player found in the frame" />
          <p>The yellow lines are its fit for this frame. The map is the same moment seen from above.</p>
        </>
      ),
    },
    {
      id: 'events',
      hold: 'map',
      stage: (
        <div className="vt-mapstage">
          <PitchMap label="Top-down pitch with the players found in the frame and an example pass">
            <line className="vt-pass" x1={PASSER.X} y1={PASSER.Y} x2={RECEIVER.X} y2={RECEIVER.Y} markerEnd="url(#vt-arrow)" />
            <circle className="vt-halo" cx={PASSER.X} cy={PASSER.Y} r={2.6} />
            <circle className="vt-halo" cx={RECEIVER.X} cy={RECEIVER.Y} r={2.6} />
          </PitchMap>
        </div>
      ),
      side: (
        <>
          <h3>Positions become events</h3>
          <p>
            Once the players and the ball have positions over time, a pass is geometry: who had the ball, where it
            went and how far.
          </p>
          <div className="vt-result is-exact">
            <ul className="vt-tags">
              <li>Pass</li>
              <li>Forward</li>
              <li>Progressive</li>
              <li>{PASS_LENGTH.toFixed(1)} m</li>
            </ul>
            <p>
              It moves the ball {PASS_GAIN.toFixed(1)} m closer to goal, past the 7 m the rules ask for in the
              attacking half. One passer and one receiver, so it is published without review.
            </p>
          </div>
          {eventsNote}
        </>
      ),
    },
    {
      id: 'unsure',
      hold: 'map',
      stage: (
        <div className="vt-mapstage">
          <PitchMap label="Top-down pitch with an example pass that lands between two players">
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
          </PitchMap>
        </div>
      ),
      side: (
        <>
          <h3>When it is unsure, it does not guess</h3>
          <div className="vt-result is-held">
            <ul className="vt-tags">
              <li>Pass</li>
              <li>Receiver unclear</li>
            </ul>
            <p>
              Two players stand {UNSURE_GAP.toFixed(1)} m apart where the ball lands. Vision does not guess which one
              received it. The event goes to an analyst.
            </p>
          </div>
        </>
      ),
    },
    {
      id: 'check',
      stage: (
        <Frame img={DRIFTED.img} alt="A frame where the fitted pitch lines have drifted off the painted lines">
          <FitLines H={DRIFTED.H} tone="machine" />
        </Frame>
      ),
      side: (
        <>
          <h3>It checks whether to trust itself</h3>
          <p>Every number depends on the pitch fit being right, so Vision grades each fit before using it.</p>
          <ErrorMeter value={DRIFTED.error} />
          <p>
            The lines have drifted off the paint. Vision measured its own error at {formatError(DRIFTED.error)}, over
            its {ERROR_LIMIT.toFixed(1)} m limit, and held the frame back.
          </p>
        </>
      ),
    },
    {
      id: 'spread',
      stage: (
        <Frame img={COLLAPSED.img} alt="A frame where the fitted pitch has collapsed into the middle of the picture">
          <FitLines H={COLLAPSED.H} tone="machine" />
          {COLLAPSED.keypoints.map((p) => (
            <circle key={p.name} className="vr-dot" cx={p.x} cy={p.y} r={9} />
          ))}
        </Frame>
      ),
      side: (
        <>
          <h3>A low error is not enough</h3>
          <ul className="vt-checks">
            <CheckRow ok title="Enough markings matched" detail={`${COLLAPSED.pointsUsed} found, ${THRESHOLDS.good.points} needed`} />
            <CheckRow ok title="Error inside the limit" detail={`${formatError(COLLAPSED.error)}, limit ${ERROR_LIMIT.toFixed(1)} m`} />
            <CheckRow
              ok={false}
              title="Markings spread across the frame"
              detail={`${COLLAPSED.spread.toFixed(2)} out of 1, ${THRESHOLDS.good.spread.toFixed(2)} needed`}
            />
          </ul>
          <p>
            The error looks fine, yet the pitch has collapsed into the middle. The matched markings are bunched in one
            patch, and a third check catches that.
          </p>
        </>
      ),
    },
    {
      id: REVIEW_STEP,
      stage: (
        <Frame img={DRIFTED.img} alt="The held frame, showing the result of the chosen decision">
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
      ),
      side: (
        <>
          <h3>A person makes the call</h3>
          <p>A held frame goes to an analyst, who has three choices. Redo plays first, and you can try the other two.</p>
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
          {decision === 'accept' ? (
            <div className="vt-result is-approx">
              <strong>The coach receives approximate zones</strong>
              <p>
                The fit stays {formatError(DRIFTED.error)} off, so nothing from this frame is reported in exact
                metres.
              </p>
            </div>
          ) : null}
          {decision === 'redo' || decision == null ? (
            <div className={`vt-result${redoDone ? ' is-exact' : ''}`}>
              <strong>{redoDone ? 'The coach receives exact stats' : 'Marking six points by hand'}</strong>
              <p>
                {redoDone
                  ? `Six hand-placed points refit the pitch. The error falls from ${formatError(DRIFTED.error)} to ${formatError(redoFit?.error ?? null)}, and the lines sit on the paint again.`
                  : `${placed} of ${FIX_LANDMARKS.length} placed.`}
              </p>
            </div>
          ) : null}
          {decision === 'limited' ? (
            <div className="vt-result is-limited">
              <strong>The coach receives clips only</strong>
              <p>The fit is thrown away. The moment can still be watched, with no positions attached.</p>
            </div>
          ) : null}
          <BatchBar />
          <p className="vr-note">
            The detections, pitch fits and grades are real output from the models and the pipeline. The review step is
            a prototype of the planned analyst workflow.
          </p>
        </>
      ),
    },
    {
      id: 'report',
      stage: <ReportDoc view={reportView} />,
      side: (
        <>
          <h3>The coach gets a report</h3>
          <p>This is what replaces the tagging: how the team did as a whole, and who did well in each position.</p>
          <Segmented
            label="Report section"
            value={reportView}
            options={[
              { value: 'team', label: 'Team' },
              { value: 'players', label: 'Players' },
            ]}
            onChange={(v) => setReportView(v as 'team' | 'players')}
          />
          <p>
            Every number would link to its clips and carry the grade from the check step, so staff know which figures
            are exact.
          </p>
          <p className="vr-note">
            The report was planned and not built. Its layout follows how clubs review a match, at team, unit and
            individual level, using the events Vision was designed to mark. The numbers are an example.
          </p>
        </>
      ),
    },
  ];

  // The first time the review step is reached, Redo plays by itself.
  const onStep = (index: number) => {
    if (steps[index]?.id !== REVIEW_STEP || shownRedo.current) return;
    shownRedo.current = true;
    decide('redo');
  };

  return (
    <>
      <p className="up-premise">
        After a match, a video analyst watches all 90 minutes and marks every event by hand. Vision was built to do the
        marking and write the report.
      </p>
      <Scrolly steps={steps} onStep={onStep} />
    </>
  );
}

function Frame({ img, alt, children }: { img: string; alt: string; children?: ReactNode }) {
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

/** Top-down pitch with the players and ball from the detection frame. */
function PitchMap({ small = false, label, children }: { small?: boolean; label: string; children?: ReactNode }) {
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
      {PLAYERS.map((p, k) => (
        <circle key={k} className="vt-player" cx={p.X} cy={p.Y} r={small ? 1.7 : 1.25} />
      ))}
      <circle className="vt-ball" cx={BALL.X} cy={BALL.Y} r={small ? 1.3 : 0.95} />
    </svg>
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

export function Actions({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  return (
    <div className="vt-actions">
      {children}
      {onBack ? (
        <button type="button" className="vt-back" onClick={onBack}>
          Back
        </button>
      ) : null}
    </div>
  );
}

/** A 0 to 3 m scale with the 1.5 m limit marked, so the error reads at a glance. */
function ErrorMeter({ value }: { value: number | null }) {
  const max = ERROR_LIMIT * 2;
  const shown = value == null ? null : Math.min(value, max);
  const over = value != null && value > ERROR_LIMIT;
  return (
    <div className={`vt-meter${over ? ' is-over' : ' is-under'}`}>
      <div className="vt-meter-head">
        <span>Position error</span>
        <strong>{formatError(value)}</strong>
      </div>
      <div className="vt-meter-track" aria-hidden="true">
        <span className="vt-meter-safe" />
        <span className="vt-meter-limit" />
        {shown != null ? <span className="vt-meter-marker" style={{ left: `${(shown / max) * 100}%` }} /> : null}
      </div>
      <div className="vt-meter-scale" aria-hidden="true">
        <span>0 m</span>
        <span>limit {ERROR_LIMIT.toFixed(1)} m</span>
        <span>{max.toFixed(0)} m</span>
      </div>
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

function BatchBar() {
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
