import { useMemo, useState, type MouseEvent } from 'react';
import { FRAME_H, FRAME_W, SEGMENTS, formatError, type Landmark, type Segment } from './data';
import {
  PITCH_LENGTH,
  PITCH_WIDTH,
  THRESHOLDS,
  gradePairs,
  pitchPath,
  type FitResult,
  type Mat3,
  type Pair,
  type Status,
} from './geometry';
import './vision.css';

type Decision =
  | { action: 'accept' }
  | { action: 'limited' }
  | { action: 'redo'; fit: FitResult; points: Array<{ x: number; y: number }> };

/** What a segment contributes to the coach's report. */
type Outcome = 'exact' | 'approx' | 'limited' | 'held';

const FLAGGED = SEGMENTS.filter((s) => s.queue === 'flagged');
const PASSED = SEGMENTS.filter((s) => s.queue === 'passed');

const OUTCOME_FROM_STATUS: Record<Status, Outcome> = {
  GOOD: 'exact',
  MEDIUM: 'approx',
  BAD: 'limited',
  FAILED: 'limited',
};

const OUTCOME_LABEL: Record<Outcome, string> = {
  exact: 'High confidence',
  approx: 'Medium confidence',
  limited: 'Limited',
  held: 'Waiting for review',
};

const OUTCOME_GETS: Record<Outcome, string> = {
  exact: 'exact measurements from this segment',
  approx: 'approximate zones from this segment',
  limited: 'clips only from this segment',
  held: 'nothing yet',
};

function outcomeFor(segment: Segment, decision: Decision | undefined): Outcome {
  if (segment.queue === 'passed') return 'exact';
  if (!decision) return 'held';
  if (decision.action === 'limited') return 'limited';
  if (decision.action === 'redo') return OUTCOME_FROM_STATUS[decision.fit.status];
  return OUTCOME_FROM_STATUS[segment.status];
}

interface Check {
  name: string;
  value: string;
  need: string;
  state: 'pass' | 'partial' | 'fail';
}

function buildChecks(points: number, error: number | null, spread: number): Check[] {
  const { good, medium } = THRESHOLDS;
  const tier = (isGood: boolean, isMedium: boolean): Check['state'] => (isGood ? 'pass' : isMedium ? 'partial' : 'fail');
  return [
    {
      name: 'Landmarks matched',
      value: String(points),
      need: `${good.points} or more`,
      state: tier(points >= good.points, points >= medium.points),
    },
    {
      name: 'Position error',
      value: formatError(error),
      need: `${good.error.toFixed(1)} m or less`,
      state: error == null ? 'fail' : tier(error <= good.error, error <= medium.error),
    },
    {
      name: 'Frame coverage',
      value: spread.toFixed(2),
      need: `${good.spread.toFixed(2)} or more`,
      state: tier(spread >= good.spread, spread >= medium.spread),
    },
  ];
}

function machineReason(segment: Segment): string {
  const { good, medium } = THRESHOLDS;
  if (segment.status === 'GOOD') {
    return 'All three checks passed, so this segment was published without anyone looking at it.';
  }
  if (segment.status === 'FAILED') {
    return `Too few of the ${segment.pointsVisible} detected landmarks agreed with each other, and a fit needs at least ${medium.points}. No pitch could be fitted.`;
  }
  if (segment.spread < medium.spread) {
    return 'The error and landmark count look acceptable, but the matched landmarks sit in one small patch of the frame. A fit built on that patch cannot be trusted across the pitch.';
  }
  if (segment.error != null && segment.error > good.error) {
    return `The position error is ${segment.error.toFixed(2)} m, above the ${good.error.toFixed(1)} m limit for exact measurements.`;
  }
  if (segment.pointsUsed < good.points) {
    return `Only ${segment.pointsUsed} landmarks were matched, and exact measurements need ${good.points}.`;
  }
  return 'The landmarks do not cover enough of the frame for exact measurements.';
}

export function ReviewQueue({ onBack }: { onBack: () => void }) {
  const [selectedId, setSelectedId] = useState(FLAGGED[0].id);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [redoing, setRedoing] = useState(false);
  const [clicks, setClicks] = useState<Array<{ x: number; y: number }>>([]);
  const [showFit, setShowFit] = useState(true);

  const segment = SEGMENTS.find((s) => s.id === selectedId) ?? SEGMENTS[0];
  const decision = decisions[segment.id];
  const landmarks = segment.redo ?? [];

  const liveFit = useMemo(() => {
    if (!redoing) return null;
    const pairs: Pair[] = clicks.map((c, k) => ({ x: c.x, y: c.y, X: landmarks[k].X, Y: landmarks[k].Y }));
    return gradePairs(pairs, FRAME_W, FRAME_H);
  }, [redoing, clicks, landmarks]);

  const redoFit = decision?.action === 'redo' ? decision.fit : null;
  const shownFit: { H: Mat3 | null; source: 'machine' | 'analyst' } = redoing
    ? { H: liveFit?.H ?? null, source: 'analyst' }
    : redoFit
      ? { H: redoFit.H, source: 'analyst' }
      : { H: segment.H, source: 'machine' };
  const fitPath = useMemo(
    () => (shownFit.H ? pitchPath(shownFit.H, FRAME_W, FRAME_H) : ''),
    [shownFit.H],
  );

  const current = redoFit ?? {
    status: segment.status,
    pointsUsed: segment.pointsUsed,
    error: segment.error,
    spread: segment.spread,
  };
  const checks = buildChecks(current.pointsUsed, current.error, current.spread);

  const outcomes = SEGMENTS.map((s) => outcomeFor(s, decisions[s.id]));
  const count = (o: Outcome) => outcomes.filter((x) => x === o).length;
  const reviewed = FLAGGED.filter((s) => decisions[s.id]).length;
  const allDone = reviewed === FLAGGED.length;

  const select = (id: string) => {
    setSelectedId(id);
    setRedoing(false);
    setClicks([]);
  };

  const decide = (next: Decision) => {
    setDecisions((prev) => ({ ...prev, [segment.id]: next }));
    setRedoing(false);
    setClicks([]);
  };

  const goNext = () => {
    const next = FLAGGED.find((s) => s.id !== segment.id && !decisions[s.id]);
    if (next) select(next.id);
  };

  const undoDecision = () => {
    setDecisions((prev) => {
      const { [segment.id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const onFrameClick = (event: MouseEvent<SVGSVGElement>) => {
    if (!redoing || clicks.length >= landmarks.length) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * FRAME_W;
    const y = ((event.clientY - box.top) / box.height) * FRAME_H;
    setClicks((prev) => [...prev, { x, y }]);
  };

  const nextLandmark = redoing ? landmarks[clicks.length] : undefined;
  const hasUnreviewedOther = FLAGGED.some((s) => s.id !== segment.id && !decisions[s.id]);

  return (
    <main className="vr-page">
      <div className="vr-shell">
        <header className="vr-header">
          <button type="button" className="vr-back" onClick={onBack}>
            Back to the walkthrough
          </button>
          <h1>The full review queue</h1>
          <p className="vr-lede">
            Seven frames from one match. Four were flagged and need a decision from you. Accept the fit, redo it by
            hand, or mark it as limited, and watch what the coach receives.
          </p>
          <p className="vr-note">
            The grades and pitch fits are real output from the pipeline. The review tool is a prototype of the planned
            analyst workflow.
          </p>
        </header>

        <div className="vr-layout">
          <nav className="vr-queue" aria-label="Segments">
            <div className="vr-queue-group" style={{ flexGrow: FLAGGED.length }}>
            <h2>
              Needs review
              <span className="vr-count">
                {reviewed} of {FLAGGED.length} done
              </span>
            </h2>
            <ul>
              {FLAGGED.map((s) => (
                <QueueRow
                  key={s.id}
                  segment={s}
                  decision={decisions[s.id]}
                  selected={s.id === segment.id}
                  onSelect={() => select(s.id)}
                />
              ))}
            </ul>
            </div>
            <div className="vr-queue-group" style={{ flexGrow: PASSED.length }}>
            <h2>
              Passed automatically
              <span className="vr-count">{PASSED.length}</span>
            </h2>
            <ul>
              {PASSED.map((s) => (
                <QueueRow
                  key={s.id}
                  segment={s}
                  decision={undefined}
                  selected={s.id === segment.id}
                  onSelect={() => select(s.id)}
                />
              ))}
            </ul>
            </div>
          </nav>

          <section className="vr-stage" aria-label="Selected segment">
            <div className={`vr-frame${redoing ? ' is-redoing' : ''}`}>
              <img src={segment.img} alt={`Match footage, ${segment.label}`} width={1280} height={720} />
              <svg
                viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
                preserveAspectRatio="none"
                onClick={onFrameClick}
                role={redoing ? 'application' : 'img'}
                aria-label={redoing ? 'Click the highlighted landmark on the frame' : 'Fitted pitch drawn over the frame'}
              >
                {showFit && fitPath ? (
                  <>
                    <path className="vr-fit-shadow" d={fitPath} />
                    <path className={`vr-fit vr-fit-${shownFit.source}`} d={fitPath} />
                  </>
                ) : null}
                {!redoing && showFit && shownFit.source === 'machine'
                  ? segment.keypoints.map((k) => <circle key={k.name} className="vr-dot" cx={k.x} cy={k.y} r={9} />)
                  : null}
                {!redoing && redoFit && decision?.action === 'redo'
                  ? decision.points.map((p, k) => <circle key={k} className="vr-dot vr-dot-analyst" cx={p.x} cy={p.y} r={9} />)
                  : null}
                {redoing ? clicks.map((p, k) => <circle key={k} className="vr-dot vr-dot-analyst" cx={p.x} cy={p.y} r={9} />) : null}
                {nextLandmark ? (
                  <circle className="vr-hint" cx={nextLandmark.x} cy={nextLandmark.y} r={34} />
                ) : null}
              </svg>
            </div>
            <div className="vr-frame-bar">
              <span>{segment.label}</span>
              {segment.H || redoFit ? (
                <label className="vr-toggle">
                  <input type="checkbox" checked={showFit} onChange={(e) => setShowFit(e.target.checked)} />
                  Show fitted pitch
                </label>
              ) : (
                <span>No pitch could be fitted</span>
              )}
            </div>
          </section>

          <aside className="vr-panel" aria-label="Review">
            {redoing ? (
              <RedoPanel
                landmarks={landmarks}
                placed={clicks.length}
                fit={liveFit}
                onUndo={() => setClicks((prev) => prev.slice(0, -1))}
                onRestart={() => setClicks([])}
                onCancel={() => {
                  setRedoing(false);
                  setClicks([]);
                }}
                onUse={() => {
                  if (liveFit) decide({ action: 'redo', fit: liveFit, points: clicks });
                }}
              />
            ) : (
              <>
                <div className="vr-grade-row">
                  <span className={`vr-grade vr-grade-${current.status.toLowerCase()}`}>{current.status}</span>
                  <span className="vr-grade-source">{redoFit ? 'Your fit' : 'Graded by the pipeline'}</span>
                </div>
                <p className="vr-reason">
                  {redoFit
                    ? `You placed ${redoFit.pointsUsed} landmarks by hand and the pitch was refitted from them.`
                    : machineReason(segment)}
                </p>
                <table className="vr-checks">
                  <thead>
                    <tr>
                      <th scope="col">Check</th>
                      <th scope="col">Value</th>
                      <th scope="col">GOOD needs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checks.map((c) => (
                      <tr key={c.name} className={`vr-check-${c.state}`}>
                        <th scope="row">{c.name}</th>
                        <td>
                          <span className="vr-check-mark" aria-hidden="true" />
                          {c.value}
                        </td>
                        <td>{c.need}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {segment.queue === 'passed' ? null : decision ? (
                  <div className="vr-decided">
                    <p>
                      <strong>
                        {decision.action === 'accept'
                          ? 'Accepted as it is.'
                          : decision.action === 'limited'
                            ? 'Marked limited accuracy.'
                            : 'Refitted by hand.'}
                      </strong>{' '}
                      The coach gets {OUTCOME_GETS[outcomeFor(segment, decision)]}.
                    </p>
                    <div className="vr-decided-actions">
                      {hasUnreviewedOther ? (
                        <button type="button" className="vr-btn vr-btn-primary" onClick={goNext}>
                          Next segment
                        </button>
                      ) : null}
                      <button type="button" className="vr-btn" onClick={undoDecision}>
                        Change decision
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="vr-actions">
                    {segment.H ? (
                      <ActionButton
                        title="Accept"
                        detail={
                          segment.status === 'MEDIUM'
                            ? 'Keep this fit. The coach gets approximate zones.'
                            : 'Keep this fit. The coach gets clips only.'
                        }
                        onClick={() => decide({ action: 'accept' })}
                      />
                    ) : null}
                    {segment.redo ? (
                      <ActionButton
                        title="Redo"
                        detail={`Mark ${segment.redo.length} landmarks yourself and refit the pitch.`}
                        onClick={() => {
                          setRedoing(true);
                          setShowFit(true);
                          setClicks([]);
                        }}
                      />
                    ) : (
                      <p className="vr-no-redo">
                        Too few pitch landmarks are clearly visible in this shot to refit it by hand.
                      </p>
                    )}
                    <ActionButton
                      title="Mark limited accuracy"
                      detail="Publish clips only. No position stats from this segment."
                      onClick={() => decide({ action: 'limited' })}
                    />
                  </div>
                )}
              </>
            )}
          </aside>
        </div>

        <section className="vr-coach" aria-label="What the coach receives">
          <div className="vr-coach-head">
            <h2>What the coach receives</h2>
            <p>
              {allDone
                ? 'Review complete. Every segment is either published or clearly marked.'
                : 'Flagged segments are held back until you decide.'}
            </p>
          </div>
          <ol className="vr-strip" aria-label="Segments by confidence">
            {SEGMENTS.map((s, k) => (
              <li key={s.id} className={`vr-strip-cell vr-outcome-${outcomes[k]}`} title={`${s.label}: ${OUTCOME_LABEL[outcomes[k]]}`}>
                <span className="vr-sr">
                  {s.label}: {OUTCOME_LABEL[outcomes[k]]}
                </span>
              </li>
            ))}
          </ol>
          <ul className="vr-coach-rows">
            <CoachRow
              tone="exact"
              count={count('exact')}
              title="Exact measurements"
              detail="Pass length, progressive passes, box entries and heatmaps"
            />
            <CoachRow
              tone="approx"
              count={count('approx')}
              title="Approximate zones"
              detail="Rough zones and pass direction, labelled medium confidence"
            />
            <CoachRow tone="limited" count={count('limited')} title="Clips only" detail="Event clips with no position stats" />
            <CoachRow tone="held" count={count('held')} title="Held for review" detail="Nothing published yet" />
          </ul>
          {reviewed > 0 ? (
            <button type="button" className="vr-btn vr-reset" onClick={() => { setDecisions({}); select(FLAGGED[0].id); }}>
              Start over
            </button>
          ) : null}
        </section>
      </div>
    </main>
  );
}

function QueueRow({
  segment,
  decision,
  selected,
  onSelect,
}: {
  segment: Segment;
  decision: Decision | undefined;
  selected: boolean;
  onSelect: () => void;
}) {
  const status = decision?.action === 'redo' ? decision.fit.status : segment.status;
  const state =
    segment.queue === 'passed'
      ? 'Published'
      : !decision
        ? 'Needs a decision'
        : decision.action === 'accept'
          ? 'Accepted'
          : decision.action === 'limited'
            ? 'Marked limited'
            : 'Refitted by hand';
  return (
    <li>
      <button type="button" className={`vr-row${selected ? ' is-selected' : ''}`} aria-current={selected} onClick={onSelect}>
        <span className="vr-row-thumb">
          <img src={segment.img} alt="" width={160} height={90} loading="lazy" />
          <span className={`vr-grade vr-grade-small vr-grade-${status.toLowerCase()}`}>{status}</span>
        </span>
        <span className="vr-row-text">
          <span className="vr-row-label">{segment.label}</span>
          <span className="vr-row-state">{state}</span>
        </span>
      </button>
    </li>
  );
}

function ActionButton({ title, detail, onClick }: { title: string; detail: string; onClick: () => void }) {
  return (
    <button type="button" className="vr-action" onClick={onClick}>
      <strong>{title}</strong>
      <span>{detail}</span>
    </button>
  );
}

function CoachRow({ tone, count, title, detail }: { tone: Outcome; count: number; title: string; detail: string }) {
  return (
    <li className={`vr-coach-row${count === 0 ? ' is-empty' : ''}`}>
      <span className={`vr-coach-count vr-outcome-${tone}`}>{count}</span>
      <span>
        <strong>{title}</strong>
        <span>{detail}</span>
      </span>
    </li>
  );
}

function RedoPanel({
  landmarks,
  placed,
  fit,
  onUndo,
  onRestart,
  onCancel,
  onUse,
}: {
  landmarks: Landmark[];
  placed: number;
  fit: FitResult | null;
  onUndo: () => void;
  onRestart: () => void;
  onCancel: () => void;
  onUse: () => void;
}) {
  const done = placed >= landmarks.length;
  const next = landmarks[placed];
  return (
    <div className="vr-redo">
      <h2>{done ? 'All landmarks placed' : `Landmark ${placed + 1} of ${landmarks.length}`}</h2>
      <p className="vr-reason">
        {done
          ? 'The pitch has been refitted from your points. Check that the lines sit on the painted lines.'
          : `Click this spot on the frame: ${next.label.toLowerCase()}. The ring shows roughly where it is.`}
      </p>
      <svg className="vr-minipitch" viewBox={`-3 -3 ${PITCH_LENGTH + 6} ${PITCH_WIDTH + 6}`} role="img" aria-label="Pitch diagram showing the landmarks to place">
        <rect x={0} y={0} width={PITCH_LENGTH} height={PITCH_WIDTH} />
        <line x1={60} y1={0} x2={60} y2={PITCH_WIDTH} />
        <circle cx={60} cy={35} r={9.15} />
        <rect x={0} y={14.5} width={20.15} height={41} />
        <rect x={99.85} y={14.5} width={20.15} height={41} />
        <rect x={0} y={25.84} width={5.5} height={18.32} />
        <rect x={114.5} y={25.84} width={5.5} height={18.32} />
        {landmarks.map((l, k) => (
          <circle
            key={l.name}
            className={k < placed ? 'is-placed' : k === placed ? 'is-next' : 'is-pending'}
            cx={l.X}
            cy={l.Y}
            r={k === placed ? 3.4 : 2.4}
          />
        ))}
      </svg>
      <p className="vr-minipitch-caption">Far touchline at the top, near touchline at the bottom.</p>

      {fit ? (
        <div className="vr-live">
          <span className={`vr-grade vr-grade-${fit.status.toLowerCase()}`}>{fit.status}</span>
          <span>
            {fit.pointsUsed} landmarks, error {formatError(fit.error)}, coverage {fit.spread.toFixed(2)}
          </span>
        </div>
      ) : (
        <p className="vr-live vr-live-empty">A fit appears after four landmarks.</p>
      )}
      {done && fit && fit.status !== 'GOOD' ? (
        <p className="vr-reason">
          {fit.pointsUsed < THRESHOLDS.good.points || fit.spread < THRESHOLDS.good.spread
            ? 'This shot does not show enough of the pitch for a GOOD grade, so this is as far as a manual fit can go.'
            : 'Placing the points more precisely would bring the error down. You can start over or use this fit.'}
        </p>
      ) : null}

      <div className="vr-redo-actions">
        {done ? (
          <button type="button" className="vr-btn vr-btn-primary" onClick={onUse} disabled={!fit}>
            Use this fit
          </button>
        ) : null}
        {placed > 0 ? (
          <button type="button" className="vr-btn" onClick={done ? onRestart : onUndo}>
            {done ? 'Start over' : 'Undo last point'}
          </button>
        ) : null}
        <button type="button" className="vr-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
