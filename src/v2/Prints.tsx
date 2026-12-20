import { useRef, type CSSProperties, type PointerEvent } from 'react';

interface Print {
  src: string;
  alt: string;
  note: string;
  wide?: boolean;
}

const PRINTS: Print[] = [
  {
    src: '/about/fxp-team.jpg',
    alt: 'A soccer team of fourteen in light blue shirts, in two rows on a pitch with a ball in front',
    note: 'FXP, my team in Malaysia',
    wide: true,
  },
  {
    src: '/about/club-world-cup.jpg',
    alt: "Inside Mercedes-Benz Stadium before Dortmund played Monterrey, with both clubs' crests laid out on the pitch",
    note: 'Club World Cup, 2025',
  },
  {
    src: '/about/bobby-dodd.jpg',
    alt: 'A Georgia Tech football game under low cloud, with the Atlanta skyline behind the scoreboard',
    note: 'Bobby Dodd Stadium',
  },
];

interface Hold {
  startX: number;
  startY: number;
  fromX: number;
  fromY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** How far a print may hang over the edge of the table. */
const OVERHANG = 36;

/**
 * Three photo prints laid on the page like prints on a table. With a mouse you
 * can pick one up and move it. On a touch screen they stay put, so a finger
 * scrolling the page never drags a photo by accident.
 */
export function Prints() {
  const top = useRef(PRINTS.length);
  const hold = useRef<Hold | null>(null);

  function pickUp(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const print = event.currentTarget;
    const figure = print.parentElement;
    const table = figure?.parentElement;
    if (!figure || !table || getComputedStyle(figure).position !== 'absolute') return;

    const fromX = Number(print.dataset.x ?? 0);
    const fromY = Number(print.dataset.y ?? 0);
    const edge = table.getBoundingClientRect();
    const box = print.getBoundingClientRect();
    hold.current = {
      startX: event.clientX,
      startY: event.clientY,
      fromX,
      fromY,
      minX: fromX + edge.left - OVERHANG - box.left,
      maxX: fromX + edge.right + OVERHANG - box.right,
      minY: fromY + edge.top - OVERHANG - box.top,
      maxY: fromY + edge.bottom + OVERHANG - box.bottom,
    };
    top.current += 1;
    figure.style.zIndex = String(top.current);
    print.setPointerCapture(event.pointerId);
    print.classList.add('is-held');
    event.preventDefault();
  }

  function carry(event: PointerEvent<HTMLDivElement>) {
    const held = hold.current;
    if (!held) return;
    const print = event.currentTarget;
    const x = Math.min(held.maxX, Math.max(held.minX, held.fromX + event.clientX - held.startX));
    const y = Math.min(held.maxY, Math.max(held.minY, held.fromY + event.clientY - held.startY));
    print.dataset.x = String(x);
    print.dataset.y = String(y);
    print.style.setProperty('--dx', `${x}px`);
    print.style.setProperty('--dy', `${y}px`);
  }

  function putDown(event: PointerEvent<HTMLDivElement>) {
    if (!hold.current) return;
    hold.current = null;
    event.currentTarget.classList.remove('is-held');
  }

  return (
    <div className="v2-table">
      {PRINTS.map((print, k) => (
        <figure
          key={print.src}
          className={print.wide ? 'v2-reveal is-wide' : 'v2-reveal'}
          style={{ ['--d' as string]: `${k * 90}ms` } as CSSProperties}
        >
          <div className="v2-print" onPointerDown={pickUp} onPointerMove={carry} onPointerUp={putDown} onPointerCancel={putDown}>
            <img src={print.src} alt={print.alt} loading="lazy" decoding="async" draggable={false} />
            <figcaption>{print.note}</figcaption>
          </div>
        </figure>
      ))}
      <p className="v2-table-hint">You can pick the photos up and move them.</p>
    </div>
  );
}
