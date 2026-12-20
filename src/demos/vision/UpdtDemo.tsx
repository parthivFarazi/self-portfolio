import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AppWindow, FormulaTable, ScoutTour } from './ScoutTour';
import { Scrolly, type Step } from './Scrolly';
import { VisionTour } from './VisionTour';
import './vision.css';

type Section = 'scoutpro' | 'vision' | 'plan';

const SECTIONS: Array<{ id: Section; name: string; line: string }> = [
  { id: 'scoutpro', name: 'ScoutPro', line: 'Before the match' },
  { id: 'vision', name: 'Vision', line: 'After the match' },
  { id: 'plan', name: 'The plan', line: 'One dataset behind both' },
];

function sectionFromPath(): Section {
  const path = window.location.pathname;
  if (path.startsWith('/demo/vision')) return 'vision';
  if (path.startsWith('/demo/plan')) return 'plan';
  return 'scoutpro';
}

/**
 * One page for UPDT, read from top to bottom: a tool for before the match, a
 * tool for after it, and the plan to join them. The bar at the top shows which
 * part is being read and how far through it the reader is.
 */
export function UpdtDemo() {
  const [current, setCurrent] = useState<Section>(sectionFromPath);
  const parts = useRef<Partial<Record<Section, HTMLElement | null>>>({});
  const bars = useRef<Partial<Record<Section, HTMLElement | null>>>({});

  // Opened at /demo/vision or /demo/plan: start at that part.
  useEffect(() => {
    const start = sectionFromPath();
    if (start !== 'scoutpro') parts.current[start]?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);

  // Follow the reading position: fill each part's bar, and keep the address in step.
  useEffect(() => {
    const check = () => {
      const mark = window.innerHeight * 0.4;
      let reading: Section = 'scoutpro';
      SECTIONS.forEach(({ id }) => {
        const part = parts.current[id];
        if (!part) return;
        const box = part.getBoundingClientRect();
        if (box.top <= mark) reading = id;
        const done = Math.max(0, Math.min(1, (mark - box.top) / box.height));
        bars.current[id]?.style.setProperty('--done', done.toFixed(3));
      });
      setCurrent(reading);
    };
    document.addEventListener('scroll', check, { capture: true, passive: true });
    window.addEventListener('resize', check, { passive: true });
    check();
    return () => {
      document.removeEventListener('scroll', check, true);
      window.removeEventListener('resize', check);
    };
  }, []);

  useEffect(() => {
    const path = `/demo/${current}`;
    if (window.location.pathname !== path && window.location.pathname.startsWith('/demo/')) {
      window.history.replaceState(window.history.state, '', path);
    }
  }, [current]);

  const jump = (id: Section) => (event: MouseEvent) => {
    event.preventDefault();
    parts.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="vr-page">
      <div className="vr-shell">
        <header className="vr-header">
          <a className="vr-back" href="/">
            <span aria-hidden="true">←</span> Back to portfolio
          </a>
          <h1>UPDT</h1>
          <p className="vr-lede">
            UPDT was built to be a football team&apos;s complete analytics package: one tool to prepare for a match and
            one to analyse it afterwards.
          </p>
          <p className="vr-note">
            I was co-founder and CTO from January to June 2026. My co-founder, a UEFA B-licensed analyst, designed the
            scoring model. I rebuilt ScoutPro as a web app and built Vision.
          </p>
        </header>

        <nav className="up-rail" aria-label="Parts of this page">
          {SECTIONS.map((s, k) => (
            <a
              key={s.id}
              ref={(link) => {
                bars.current[s.id] = link;
              }}
              href={`/demo/${s.id}`}
              className={`up-rail-part${s.id === current ? ' is-current' : ''}`}
              aria-current={s.id === current ? 'true' : undefined}
              onClick={jump(s.id)}
            >
              <span className="up-rail-num">{k + 1}</span>
              <span className="up-rail-text">
                <strong>{s.name}</strong>
                <span>{s.line}</span>
              </span>
            </a>
          ))}
        </nav>

        {SECTIONS.map((s) => (
          <section
            key={s.id}
            id={s.id}
            className="up-part"
            ref={(part) => {
              parts.current[s.id] = part;
            }}
            aria-labelledby={`up-${s.id}`}
          >
            <h2 id={`up-${s.id}`}>
              {s.name}: {s.line.toLowerCase()}
            </h2>
            {s.id === 'scoutpro' ? <ScoutTour /> : null}
            {s.id === 'vision' ? <VisionTour /> : null}
            {s.id === 'plan' ? <Plan /> : null}
          </section>
        ))}

        <p className="up-end">
          <a className="vr-btn vr-btn-primary" href="/">
            Back to portfolio
          </a>
          <a className="vr-btn" href="/scoutpro-app/" target="_blank" rel="noopener noreferrer">
            Open the real ScoutPro app <span aria-hidden="true">↗</span>
            <span className="vr-sr"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </main>
  );
}

/** The two tools and where their data came from. In the plan, one dataset sits between them. */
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

function Plan() {
  const steps: Step[] = [
    {
      id: 'ran',
      hold: 'flow',
      stage: <PlanDiagram joined={false} />,
      side: (
        <>
          <h3>How it ran</h3>
          <p>
            The two tools ran side by side. ScoutPro worked from stats exported from Wyscout. Vision worked from the
            team&apos;s own match video. Nothing passed between them.
          </p>
        </>
      ),
    },
    {
      id: 'joined',
      hold: 'flow',
      stage: <PlanDiagram joined />,
      side: (
        <>
          <h3>One dataset behind both</h3>
          <p>
            Every match Vision processed would add its events to a dataset UPDT owned, built like Wyscout&apos;s.
            ScoutPro would then run on that in-house data, and the bought export would no longer be needed.
          </p>
          <p className="vr-note">This was the plan. The dataset and the link between the tools were not built.</p>
        </>
      ),
    },
    {
      id: 'example',
      stage: (
        <AppWindow active="Search">
          <div className="sp-head">
            <div>
              <h3>One rating, one player</h3>
              <p>The five counts behind a Progression rating</p>
            </div>
          </div>
          <FormulaTable linkFirstRow />
        </AppWindow>
      ),
      side: (
        <>
          <h3>Where the two would have joined</h3>
          <p>
            ScoutPro&apos;s Progression rating is built from five counts. The one with the most weight is the
            progressive pass, the same event Vision was designed to mark.
          </p>
        </>
      ),
    },
  ];

  return (
    <>
      <p className="up-premise">
        ScoutPro and Vision were two tools for two moments in a team&apos;s week. The plan was to put one dataset behind
        both.
      </p>
      <Scrolly steps={steps} />
    </>
  );
}
