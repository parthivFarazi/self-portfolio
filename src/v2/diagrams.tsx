import type { ReactNode } from 'react';

/**
 * What each project's page shows in place of some of its paragraphs: the key
 * figures, and one or two labelled diagrams. Every label restates something the
 * page already said in words. Nothing here is new information.
 */

interface FlowStep {
  title: string;
  note?: string;
}

/** Boxes joined by dashed arrows, read left to right (top to bottom on a phone). */
function Flow({ steps, again }: { steps: FlowStep[]; again?: string }) {
  return (
    <>
      <ol className="dg-flow">
        {steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            {step.note ? <span>{step.note}</span> : null}
          </li>
        ))}
      </ol>
      {again ? <p className="dg-again">{again}</p> : null}
    </>
  );
}

interface Side {
  title: string;
  points: string[];
  chosen?: boolean;
}

/** Two options side by side. The one that was chosen is marked. */
function Compare({ left, right }: { left: Side; right: Side }) {
  return (
    <div className="dg-compare">
      {[left, right].map((side) => (
        <div key={side.title} className={side.chosen ? 'is-chosen' : undefined}>
          <strong>{side.title}</strong>
          <ul>
            {side.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Diagram({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="dg v2-reveal">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// ── Pong Baseball: one steal, drawn on the diamond ───────────────────────

const BASES: Record<string, [number, number]> = { home: [0, 62], first: [62, 0], second: [0, -62], third: [-62, 0] };

function Diamond({ x, runners, moves }: { x: number; runners: Array<{ name: string; base: string }>; moves?: Array<[string, string]> }) {
  return (
    <g transform={`translate(${x} 104)`}>
      <path d="M0 62L62 0L0 -62L-62 0Z" />
      {Object.entries(BASES).map(([name, [bx, by]]) => (
        <rect key={name} className="dg-base" x={bx - 5} y={by - 5} width="10" height="10" transform={`rotate(45 ${bx} ${by})`} />
      ))}
      {moves?.map(([from, to]) => {
        const [x1, y1] = BASES[from];
        const [x2, y2] = BASES[to];
        // The run curves outside the base path, and stops short of the next base.
        const cx = (x1 + x2) * 0.86;
        const cy = (y1 + y2) * 0.86;
        const ex = x2 + (x1 - x2) * 0.2 + (cx - (x1 + x2) / 2) * 0.35;
        const ey = y2 + (y1 - y2) * 0.2 + (cy - (y1 + y2) / 2) * 0.35;
        const sx = x1 + (x2 - x1) * 0.2 + (cx - (x1 + x2) / 2) * 0.35;
        const sy = y1 + (y2 - y1) * 0.2 + (cy - (y1 + y2) / 2) * 0.35;
        const angle = Math.atan2(ey - cy, ex - cx);
        const wing = (turn: number) => `${(ex - 8 * Math.cos(angle + turn)).toFixed(1)} ${(ey - 8 * Math.sin(angle + turn)).toFixed(1)}`;
        return (
          <g key={from} className="dg-run">
            <path d={`M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`} strokeDasharray="5 5" />
            <path d={`M${wing(0.55)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${wing(-0.55)}`} />
          </g>
        );
      })}
      {runners.map(({ name, base }) => {
        const [bx, by] = BASES[base];
        const ox = bx === 0 ? 0 : bx > 0 ? 22 : -22;
        const oy = by === 0 ? 0 : by > 0 ? 22 : -22;
        return (
          <g key={name}>
            <circle className="dg-runner" cx={bx + ox} cy={by + oy} r="12" />
            <text x={bx + ox} y={by + oy + 5}>
              {name}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Steal() {
  return (
    <>
      <div className="dg-drawn">
        <svg viewBox="0 0 520 216" role="img" aria-label="Two diamonds. Before the steal, A is on second and B is on first. After it, A is on third and B is on second.">
          <Diamond
            x={130}
            runners={[
              { name: 'A', base: 'second' },
              { name: 'B', base: 'first' },
            ]}
            moves={[
              ['second', 'third'],
              ['first', 'second'],
            ]}
          />
          <Diamond
            x={390}
            runners={[
              { name: 'A', base: 'third' },
              { name: 'B', base: 'second' },
            ]}
          />
        </svg>
        <div className="dg-drawn-notes">
          <p>
            <strong>Before.</strong> A is on second and is busy throwing. B is on first, and steals for A.
          </p>
          <p>
            <strong>After.</strong> Both runners move up a base. The steal is credited to B.
          </p>
        </div>
      </div>
      <Flow
        steps={[
          { title: 'One event is saved', note: 'who stole, who defended, and the bases before and after' },
          { title: 'The scoreboard', note: 'reads the bases' },
          { title: 'The stats', note: 'read the names' },
        ]}
      />
    </>
  );
}

// ── xGenius: what a run is scored on ─────────────────────────────────────

function RunScore() {
  const earns: Array<[string, string]> = [
    ['The runner receives the pass', 'counts the most'],
    ['The run breaks the defensive line', 'counts second most'],
    ['It pushes that line back', ''],
    ['Each opponent it gets past', ''],
  ];
  return (
    <ul className="dg-score">
      {earns.map(([label, weight]) => (
        <li key={label}>
          <span className="dg-sign" aria-hidden="true">
            +
          </span>
          <span>
            <strong>{label}</strong>
            {weight ? <em>{weight}</em> : null}
          </span>
        </li>
      ))}
      <li className="is-minus">
        <span className="dg-sign" aria-hidden="true">
          −
        </span>
        <span>
          <strong>Every second the run takes</strong>
          <em>loses a little</em>
        </span>
      </li>
    </ul>
  );
}

// ── 3D island: how the Petronas Towers are put together in the code ─────

function Towers() {
  return (
    <div className="dg-drawn">
      <svg viewBox="0 0 520 196" role="img" aria-label="Two squares, one turned 45 degrees, make an eight-pointed star. Each tower is four sections stacked, each narrower than the one below, with a bridge between the towers.">
        <polygon points="96.5,128.5 31.5,128.5 31.5,63.5 96.5,63.5" />
        <polygon className="dg-run" points="110.0,96.0 64.0,142.0 18.0,96.0 64.0,50.0" strokeDasharray="5 5" />
        <path className="dg-run" d="M120 96H138" strokeDasharray="4 4" />
        <path className="dg-run" d="M134 91L140 96L134 101" />
        <polygon className="dg-base" points="242.0,96.0 228.5,109.5 228.5,128.5 209.5,128.5 196.0,142.0 182.5,128.5 163.5,128.5 163.5,109.5 150.0,96.0 163.5,82.5 163.5,63.5 182.5,63.5 196.0,50.0 209.5,63.5 228.5,63.5 228.5,82.5" />
        <path d="M330 182H504" />
        <g className="dg-base">
          <rect x="359.5" y="130.0" width="25.0" height="52.0" />
          <rect x="361.6" y="88.4" width="20.8" height="41.6" />
          <rect x="363.2" y="57.2" width="17.7" height="31.2" />
          <rect x="365.0" y="36.4" width="14.0" height="20.8" />
          <path d="M372 36.4V15.6" />
          <rect x="449.5" y="130.0" width="25.0" height="52.0" />
          <rect x="451.6" y="88.4" width="20.8" height="41.6" />
          <rect x="453.2" y="57.2" width="17.7" height="31.2" />
          <rect x="455.0" y="36.4" width="14.0" height="20.8" />
          <path d="M462 36.4V15.6" />
          <rect x="382.4" y="88.4" width="69.2" height="10.4" />
        </g>
      </svg>
      <div className="dg-drawn-notes">
        <p>
          <strong>The floor plan.</strong> Two squares, one turned 45 degrees, make an eight-pointed star.
        </p>
        <p>
          <strong>Each tower.</strong> Four sections stacked, each narrower than the one below, with a bridge between
          the two towers.
        </p>
      </div>
    </div>
  );
}

export interface Figure {
  big: string;
  small: string;
}

export interface PageVisuals {
  /** The numbers under the page's opening. */
  figures?: Figure[];
  /** Which paragraphs each section keeps, by position. A section not listed keeps them all. */
  keep?: Record<number, number[]>;
  /** A diagram shown in a section, by the section's position. */
  diagrams?: Record<number, ReactNode>;
  /** How many of the section's paragraphs come before its diagram. Left out, the diagram comes last. */
  place?: Record<number, number>;
}

export const VISUALS: Record<string, PageVisuals> = {
  'pong-baseball': {
    figures: [
      { big: '70+', small: 'people used it' },
      { big: '1', small: 'button press for each play' },
      { big: '2+ hours', small: 'of typing after every game, before the app' },
    ],
    keep: { 0: [0], 1: [0, 2], 2: [0] },
    diagrams: {
      2: (
        <Diagram caption="An example steal, and how the app stores it.">
          <Steal />
        </Diagram>
      ),
    },
  },
  qard: {
    figures: [
      { big: '200+', small: 'waitlist sign-ups in the first 30 days' },
      { big: '35%', small: 'faster first page load, in my testing' },
      { big: '40%', small: 'longer average visit, in my testing' },
    ],
    keep: { 2: [0] },
    diagrams: {
      2: (
        <Diagram caption="The fix for the slow page.">
          <Compare
            left={{ title: 'Before: fade the card away', points: ['The fade was where the screen started to stutter.'] }}
            right={{
              title: 'After: cover it',
              chosen: true,
              points: [
                "A plain rectangle in the page's background colour covers the card.",
                'The visitor sees the card disappear either way.',
                'The 3D code loads only when it is needed.',
              ],
            }}
          />
        </Diagram>
      ),
    },
  },
  'quote-search': {
    figures: [
      { big: '493,000', small: 'quotes in the index' },
      { big: '768', small: 'numbers describe each quote' },
      { big: '< 100 ms', small: 'to find the nearest quotes' },
      { big: '25 min', small: 'to build the whole index' },
    ],
    keep: { 1: [2], 2: [2] },
    place: { 1: 0, 2: 0 },
    diagrams: {
      1: (
        <Diagram caption="What happens to a question.">
          <Flow
            steps={[
              { title: 'A question', note: 'in plain words' },
              { title: '768 numbers', note: "from Google's EmbeddingGemma-300m model" },
              { title: 'FAISS on a GPU', note: 'finds the nearest quotes in under 100 ms' },
              { title: 'A language model', note: 'answers using those quotes' },
            ]}
          />
        </Diagram>
      ),
      2: (
        <Diagram caption="Where to keep the vectors.">
          <Compare
            left={{
              title: 'FAISS',
              chosen: true,
              points: ['Built for fast lookups on data that stays put.', 'The quotes are a fixed collection that hardly ever changes.'],
            }}
            right={{
              title: 'pgvector',
              points: ['Lives inside a Postgres database and takes updates easily.', 'Slower to search. The choice if the data changed often.'],
            }}
          />
        </Diagram>
      ),
    },
  },
  'vini-run': {
    figures: [
      { big: '60', small: 'screen redraws every second' },
      { big: '5', small: 'levels in the version you can play' },
    ],
    keep: { 1: [1, 2], 2: [0] },
    place: { 1: 0 },
    diagrams: {
      1: (
        <Diagram caption="The game is always in exactly one state.">
          <Flow
            steps={[{ title: 'Title screen' }, { title: 'Play' }, { title: 'A win or a loss' }]}
            again="A button press or a collision moves it from one state to another."
          />
        </Diagram>
      ),
      2: (
        <Diagram caption="Every frame follows the same order.">
          <Flow
            steps={[
              { title: 'Read the buttons' },
              { title: 'Update the state' },
              { title: 'Wait for the gap', note: 'between two redraws' },
              { title: 'Draw', note: 'large pictures are copied with DMA' },
            ]}
            again="Then again, 60 times a second."
          />
        </Diagram>
      ),
    },
  },
  soothe: {
    figures: [{ big: '90%+', small: 'of the code covered by tests' }],
    keep: { 1: [1] },
    place: { 1: 0 },
    diagrams: {
      1: (
        <Diagram caption="The two kinds of test I wrote.">
          <Compare
            left={{ title: 'White-box tests', points: ['Check the code from the inside, one path at a time.'] }}
            right={{ title: 'Black-box tests', points: ['Check the app from the outside, the way a user meets it, without looking at the code.'] }}
          />
        </Diagram>
      ),
    },
  },
  'receipt-reader': {
    figures: [
      { big: '1,000+', small: 'receipts used to fine-tune the model' },
      { big: '2 hours', small: 'a week saved on receipts' },
    ],
    keep: { 1: [1, 2] },
    place: { 1: 0 },
    diagrams: {
      1: (
        <Diagram caption="What the model does.">
          <Flow
            steps={[
              { title: 'A photo of a receipt' },
              { title: 'Donut', note: 'a document-understanding model, deployed through Hugging Face' },
              { title: 'Structured data', note: 'the fields, ready for the system' },
            ]}
          />
        </Diagram>
      ),
    },
  },
  xgenius: {
    keep: { 1: [0, 1, 3] },
    place: { 1: 2 },
    diagrams: {
      1: (
        <Diagram caption="The Off-Ball Run Impact Score.">
          <RunScore />
        </Diagram>
      ),
    },
  },
  'voice-tutor': {
    figures: [{ big: '3', small: 'design patterns taught: Strategy, Composite and Observer' }],
    keep: { 0: [0, 3] },
    place: { 0: 1 },
    diagrams: {
      0: (
        <Diagram caption="How a call went.">
          <Flow
            steps={[
              { title: 'Call the number' },
              { title: 'Choose a pattern', note: 'Strategy, Composite or Observer' },
              { title: 'Ask about it', note: 'an example, a use case or the benefits' },
            ]}
            again="The caller could switch to another pattern in the middle of the call."
          />
        </Diagram>
      ),
    },
  },
  island: {
    figures: [
      { big: '15', small: 'buildings on the island to walk up to' },
      { big: '8', small: 'points on the floor plan of each tower' },
      { big: '4', small: 'sections stacked in each tower' },
    ],
    diagrams: {
      2: (
        <Diagram caption="The idea that made it click.">
          <Flow
            steps={[
              { title: 'Simple 3D shapes', note: 'where every building starts' },
              { title: 'Layers of detail', note: 'added as you go' },
              { title: 'The island', note: 'the concept behind the Qard card, at a larger scale' },
            ]}
          />
        </Diagram>
      ),
      3: (
        <Diagram caption="How the Petronas Towers are put together in the code.">
          <Towers />
        </Diagram>
      ),
    },
  },
  robot: {
    keep: { 1: [1, 2] },
    place: { 1: 0 },
    diagrams: {
      1: (
        <Diagram caption="How the robot works.">
          <Flow
            steps={[
              { title: 'Solar panel', note: 'the power, for fields outdoors' },
              { title: 'Arduino', note: 'runs my C++ code' },
              { title: 'Tracks and a brush', note: 'the brush sweeps litter in' },
              { title: 'Collector', note: 'holds the litter on board' },
            ]}
          />
        </Diagram>
      ),
    },
  },
};
