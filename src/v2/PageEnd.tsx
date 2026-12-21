import { SignOff } from './SignOff';
import './v2.css';
import './board/board.css';

/**
 * How every project closes: a way back to all the work, a way on to the next
 * project, and then "Get in touch". The project pages have this built in.
 * These two pieces give the same ending to pages laid out differently, such
 * as the UPDT and valuations pages.
 */
export function NextNav({ next }: { next: { name: string; href: string } }) {
  return (
    <nav className="v2-next v2-ending" aria-label="More work">
      <a href="/">All work</a>
      <a href={next.href}>
        Next: {next.name} <span aria-hidden="true">→</span>
      </a>
    </nav>
  );
}

export function Ending() {
  return (
    <div className="v2-ending">
      <SignOff />
    </div>
  );
}
