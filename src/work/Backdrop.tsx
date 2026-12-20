import type { Motif } from './themes';
import './themes.css';

/** A project's motif, repeated faintly behind the top of its page and fading out. */
export function Backdrop({ motif }: { motif: Motif }) {
  return (
    <div className="pg-backdrop" aria-hidden="true">
      <i className={`is-${motif}`} />
    </div>
  );
}
