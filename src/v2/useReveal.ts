import { useEffect } from 'react';

/**
 * Lets each marked block ease into place once, the first time it scrolls into
 * view. Nothing repeats, and people who ask for reduced motion see the page
 * without it (the hidden starting state only exists in the motion styles).
 *
 * It checks positions on scroll instead of waiting to be told a block is
 * crossing the edge, so jumping down the page (End key, the scrollbar, the
 * back button) also shows everything that was skipped past.
 */
export function useReveal() {
  useEffect(() => {
    let pending = Array.from(document.querySelectorAll<HTMLElement>('.v2-reveal:not(.is-in)'));

    // Runs straight from the scroll event. There are only a couple of dozen
    // blocks to measure, and waiting for the next animation frame would mean
    // nothing appears while the tab is in the background.
    const check = () => {
      const line = window.innerHeight * 0.92;
      pending = pending.filter((item) => {
        if (item.getBoundingClientRect().top > line) return true;
        item.classList.add('is-in');
        return false;
      });
      if (pending.length === 0) stop();
    };

    const stop = () => {
      // The page scrolls inside its own box, so listen as the event passes down.
      document.removeEventListener('scroll', check, true);
      window.removeEventListener('resize', check);
    };

    document.addEventListener('scroll', check, { capture: true, passive: true });
    window.addEventListener('resize', check, { passive: true });
    check();

    return stop;
  }, []);
}
