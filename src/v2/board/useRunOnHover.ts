import { useEffect } from 'react';

/**
 * The two places that set a diagram going: the diagram itself, and the name
 * beside it. They are separate, so crossing from one to the other counts too.
 */
const SPOT = '.bd-mark, .bd-title > :not(.bd-mark), .bd-head-row > h1';
/** A project's name with its diagram, on the home page and on its own page. */
const GROUP = '.bd-title, .bd-head-row';

/**
 * Each time the pointer comes onto a project's name or its diagram, the dashed
 * run in that diagram moves along once, in the direction it is heading.
 *
 * It is started from here, not from a hover style, so that it plays the same
 * way every time: the whole move, start to finish, whether the pointer stays,
 * leaves at once or comes straight back.
 */
export function useRunOnHover() {
  useEffect(() => {
    const play = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const spot = event.target.closest(SPOT);
      if (!spot) return;
      // Moving about inside the name, or inside the diagram, is not arriving on it again.
      if (event.relatedTarget instanceof Node && spot.contains(event.relatedTarget)) return;

      const emblem = spot.closest(GROUP)?.querySelector('.bd-emblem');
      // One still on its way is left to finish; starting it again would make it jump.
      if (!emblem || emblem.classList.contains('is-running')) return;
      emblem.classList.add('is-running');
    };

    const rest = (event: AnimationEvent) => {
      if (event.animationName !== 'bd-march' || !(event.target instanceof Element)) return;
      event.target.closest('.bd-emblem')?.classList.remove('is-running');
    };

    document.addEventListener('pointerover', play);
    document.addEventListener('animationend', rest);
    document.addEventListener('animationcancel', rest);
    return () => {
      document.removeEventListener('pointerover', play);
      document.removeEventListener('animationend', rest);
      document.removeEventListener('animationcancel', rest);
    };
  }, []);
}
