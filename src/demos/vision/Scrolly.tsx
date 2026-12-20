import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * A walkthrough that is read by scrolling. On a wide screen the picture stays
 * in place while the steps scroll past it, and the picture changes to match the
 * step being read. On a narrow screen each step simply has its picture above it.
 * Nothing has to be clicked to see all of it.
 */
export interface Step {
  id: string;
  /** Steps that share a name here keep the same picture on screen, so only what is drawn on it changes. */
  hold?: string;
  stage: ReactNode;
  side: ReactNode;
}

const WIDE = '(min-width: 1001px)';

export function Scrolly({ steps, onStep }: { steps: Step[]; onStep?: (index: number) => void }) {
  const [active, setActive] = useState(0);
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  const blocks = useRef<Array<HTMLElement | null>>([]);
  const report = useRef(onStep);
  report.current = onStep;

  useEffect(() => {
    const media = window.matchMedia(WIDE);
    const onMedia = () => setWide(media.matches);
    media.addEventListener('change', onMedia);

    // The step being read is the one nearest the middle of the screen.
    const check = () => {
      const mark = window.innerHeight * 0.42;
      let best = 0;
      let nearest = Infinity;
      blocks.current.forEach((block, k) => {
        if (!block) return;
        const box = block.getBoundingClientRect();
        const gap = Math.abs((box.top + box.bottom) / 2 - mark);
        if (gap < nearest) {
          nearest = gap;
          best = k;
        }
      });
      setActive(best);
    };
    document.addEventListener('scroll', check, { capture: true, passive: true });
    window.addEventListener('resize', check, { passive: true });
    check();

    return () => {
      media.removeEventListener('change', onMedia);
      document.removeEventListener('scroll', check, true);
      window.removeEventListener('resize', check);
    };
  }, []);

  useEffect(() => {
    report.current?.(active);
  }, [active]);

  const current = steps[active] ?? steps[0];

  return (
    <div className={wide ? 'sy is-wide' : 'sy'}>
      {wide ? (
        <div className="sy-stage">
          <div className="sy-stage-in" key={current.hold ?? current.id}>
            {current.stage}
          </div>
        </div>
      ) : null}
      <div className="sy-steps">
        {steps.map((step, k) => (
          <section
            key={step.id}
            ref={(block) => {
              blocks.current[k] = block;
            }}
            className={`sy-step${k === active ? ' is-current' : ''}`}
          >
            {wide ? null : <div className="sy-inline">{step.stage}</div>}
            <div className="vt-side">{step.side}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
