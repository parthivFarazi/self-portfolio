import { Suspense, lazy, useEffect, useRef, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { useGame } from './state/gameStore';
import { Audio } from './audio/AudioManager';
import { BUILDINGS, getBuilding, type BuildingId } from './data/buildings';
import { WorldLoadingScreen } from './components/ui/WorldLoadingScreen';
import { RouteLoadingScreen } from './components/ui/RouteLoadingScreen';
import { findProject } from './work/projects';

const loadExploreRoute = () => import('./routes/ExploreRoute');
const loadCharacterRoute = () => import('./routes/CharacterRoute');

const ExploreRoute = lazy(loadExploreRoute);
// Design-reference page at /character — not linked from the app UI.
const CharacterRoute = lazy(loadCharacterRoute);

// The portfolio's own pages. Moving between them happens in place, with a
// transition, instead of loading a new document. Each page's code is fetched
// before the move starts, so the new page is complete in its first frame.
/* eslint-disable @typescript-eslint/no-explicit-any */
const PAGES = {
  landing: () => import('./v2/HomeV2').then((m) => m.HomeV2 as ComponentType<any>),
  work: () => import('./v2/ProjectV2').then((m) => m.ProjectV2 as ComponentType<any>),
  vision: () => import('./demos/vision/UpdtDemo').then((m) => m.UpdtDemo as ComponentType<any>),
  valuations: () => import('./demos/valuations/Valuations').then((m) => m.Valuations as ComponentType<any>),
};
type PageRoute = keyof typeof PAGES;
const loaded: Partial<Record<PageRoute, ComponentType<any>>> = {};
/* eslint-enable @typescript-eslint/no-explicit-any */
const loading: Partial<Record<PageRoute, Promise<void>>> = {};

const isPage = (route: string): route is PageRoute => route in PAGES;

function ensure(route: string): Promise<void> {
  if (!isPage(route)) return Promise.resolve();
  loading[route] ??= PAGES[route]().then((component) => {
    loaded[route] = component;
  });
  return loading[route]!;
}

type AppRoute = 'landing' | 'explore' | 'character' | 'vision' | 'valuations' | 'work';

// The tactics-board look was previewed under /a before it became the main site.
// Those addresses still work, and are rewritten to the main ones.
const PREVIEW = 'a';
const segments = (pathname: string) => {
  const segs = pathname.split('/').filter(Boolean);
  return segs[0] === PREVIEW ? segs.slice(1) : segs;
};

const PANEL_IDS = new Set<string>(BUILDINGS.map((b) => b.id));

// URLs are /quick and /explore, with an optional open panel as a second
// segment (/quick/updt, /explore/lighthouse) so panels are shareable,
// refresh-safe, and the browser Back gesture closes them instead of
// ejecting the visitor from the whole mode.
function parseLocation(pathname: string, hash: string): { route: AppRoute; panel: BuildingId | null } {
  const segs = segments(pathname);
  let route: AppRoute = 'landing';
  // The old Quick View (/quick) is retired: the home page replaced it.
  if (segs[0] === 'explore' || hash === '#explore') route = 'explore';
  else if (segs[0] === 'character') route = 'character';
  else if (segs[0] === 'demo' && segs[1] === 'valuations') route = 'valuations';
  else if (segs[0] === 'work') route = 'work';
  else if (segs[0] === 'demo' && ['vision', 'scoutpro', 'plan', 'updt'].includes(segs[1] ?? '')) route = 'vision';
  // Only the 3D island has panels. A project page such as /work/qard shares a name with one, but is not one.
  const panel = route === 'explore' && segs[1] && PANEL_IDS.has(segs[1]) ? (segs[1] as BuildingId) : null;
  return { route, panel };
}

function pathFor(route: AppRoute, panel: BuildingId | null): string {
  if (route === 'landing') return '/';
  if (route === 'valuations') return '/demo/valuations';
  if (route === 'work') return `/${segments(window.location.pathname).join('/')}`;
  if (route === 'vision') {
    const section = window.location.pathname.split('/').filter(Boolean)[1];
    return section === 'vision' || section === 'plan' ? `/demo/${section}` : '/demo/scoutpro';
  }
  return `/${route}${panel ? `/${panel}` : ''}`;
}

function applyDocumentTitle(route: AppRoute, panel: BuildingId | null) {
  if (panel) {
    document.title = `${getBuilding(panel).name} | Parthiv Farazi`;
  } else if (route === 'explore') {
    document.title = '3D island | Parthiv Farazi';
  } else if (route === 'character') {
    document.title = 'Character Sheet — Parthiv Farazi';
  } else if (route === 'valuations') {
    document.title = 'College football valuations | Parthiv Farazi';
  } else if (route === 'work') {
    const project = findProject(segments(window.location.pathname)[1]);
    document.title = project ? `${project.name} | Parthiv Farazi` : 'Parthiv Farazi';
  } else if (route === 'vision') {
    document.title = 'UPDT | Parthiv Farazi';
  } else {
    document.title = 'Parthiv Farazi';
  }
}

/** The page's own scrolling box. Each page scrolls inside one. */
const scroller = () => document.querySelector<HTMLElement>('.v2, .vr-page');

/** Which row of the home page a page's address belongs to. */
function rowFor(pathname: string): string | null {
  const segs = segments(pathname);
  if (segs[0] === 'work' && segs[1]) return segs[1];
  if (segs[0] === 'demo' && segs[1] === 'valuations') return 'valuations';
  if (segs[0] === 'demo') return 'updt';
  return null;
}

/** Lets a row's name and diagram travel to their place on the page being opened, and back. */
function share(pathname: string): HTMLElement | null {
  document.querySelectorAll('.vt-shared').forEach((row) => row.classList.remove('vt-shared'));
  const slug = rowFor(pathname);
  const row = slug ? document.getElementById(`row-${slug}`) : null;
  row?.classList.add('vt-shared');
  return row;
}

/** Runs a change of page as one transition, where the browser can and the visitor has not asked for less motion. */
function transition(update: () => void) {
  const start = (document as Document & { startViewTransition?: (run: () => void) => { finished: Promise<void>; ready: Promise<void> } }).startViewTransition;
  if (!start || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }
  const move = start.call(document, update);
  const tidy = () => document.querySelectorAll('.vt-shared').forEach((row) => row.classList.remove('vt-shared'));
  // A transition the browser skips (a hidden tab, a second click) still changes the page.
  move.ready.catch(() => undefined);
  move.finished.then(tidy, tidy);
}

// Where the home page was left, so "All work" comes back to the same place.
let homeScroll = 0;

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocation(window.location.pathname, window.location.hash).route);
  const [path, setPath] = useState(() => window.location.pathname);
  const [, setReady] = useState(0);
  const shown = useRef(window.location.pathname);

  // Canonicalize the boot URL and restore a deep-linked panel.
  useEffect(() => {
    const { route: initialRoute, panel } = parseLocation(window.location.pathname, window.location.hash);
    const nextPath = pathFor(initialRoute, panel);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.replaceState(null, '', nextPath);
    }
    setRoute(initialRoute);
    setPath(nextPath);
    shown.current = nextPath;
    if (panel) useGame.getState().openBuilding(panel);
    applyDocumentTitle(initialRoute, panel);
    void ensure(initialRoute).then(() => setReady((n) => n + 1));
  }, []);

  // Arriving on a page: put it where it should be scrolled to, and let the
  // row it came from (or is going back to) carry its name across.
  const arrive = (pathname: string, from: string, top: number) => {
    const box = scroller();
    if (top > 0) {
      // Coming back to somewhere already seen: no entrance, everything in place.
      box?.classList.add('is-returning');
      window.setTimeout(() => box?.classList.remove('is-returning'), 700);
    }
    // A page that has just been built is already at its top, or where it put itself.
    if (top > 0) box?.scrollTo({ top, behavior: 'instant' });
    window.history.replaceState({ ...(window.history.state ?? {}), scroll: top }, '');
    // Tell the page it has moved, so what is now in view shows straight away.
    window.dispatchEvent(new Event('resize'));
    if (parseLocation(pathname, '').route === 'landing') share(from);
  };

  // Open one of the portfolio's own pages in place.
  const go = async (pathname: string) => {
    const next = parseLocation(pathname, '');
    await ensure(next.route);
    const from = window.location.pathname;
    if (from === pathname) return;
    const leaving = scroller()?.scrollTop ?? 0;
    if (parseLocation(from, '').route === 'landing') homeScroll = leaving;
    window.history.replaceState({ ...(window.history.state ?? {}), scroll: leaving }, '');
    share(pathname);
    transition(() => {
      flushSync(() => {
        window.history.pushState(null, '', pathname);
        useGame.getState().closeBuilding();
        setRoute(next.route);
        setPath(pathname);
      });
      shown.current = pathname;
      applyDocumentTitle(next.route, null);
      arrive(pathname, from, next.route === 'landing' ? homeScroll : 0);
    });
  };

  // Links between the portfolio's own pages are handled here. Anything else
  // (another site, a new tab, the 3D island, a file) is left to the browser.
  useEffect(() => {
    const target = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.hasAttribute('download')) return null;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || !isPage(parseLocation(url.pathname, '').route)) return null;
      if (url.pathname.includes('.')) return null;
      return url;
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = target(event);
      if (!url) return;
      // A link to a place on the page being read is an ordinary jump.
      if (url.pathname === window.location.pathname) {
        if (!url.hash) event.preventDefault();
        return;
      }
      event.preventDefault();
      void go(url.pathname);
    };
    // Fetch a page's code as soon as its link is pointed at, touched or focused.
    const warm = (event: Event) => {
      const url = target(event);
      if (url) void ensure(parseLocation(url.pathname, '').route);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
    document.addEventListener('focusin', warm);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', warm);
      document.removeEventListener('touchstart', warm);
      document.removeEventListener('focusin', warm);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Remember how far each page was scrolled, so Back and Forward return to it.
  useEffect(() => {
    let timer = 0;
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const top = scroller()?.scrollTop ?? 0;
        if (parseLocation(window.location.pathname, '').route === 'landing') homeScroll = top;
        window.history.replaceState({ ...(window.history.state ?? {}), scroll: top }, '');
      }, 160);
    };
    document.addEventListener('scroll', save, { capture: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('scroll', save, true);
    };
  }, []);

  // Back/Forward: sync both the route and the open-panel state.
  useEffect(() => {
    const syncFromLocation = async () => {
      const pathname = window.location.pathname;
      const { route: nextRoute, panel } = parseLocation(pathname, window.location.hash);
      const from = shown.current;
      const saved = Number((window.history.state as { scroll?: number } | null)?.scroll ?? 0);
      const apply = () => {
        setRoute(nextRoute);
        setPath(pathname);
        const { activeBuildingId, openBuilding, closeBuilding } = useGame.getState();
        if (panel && panel !== activeBuildingId) openBuilding(panel);
        if (!panel && activeBuildingId) closeBuilding();
      };
      // The UPDT page moves between its own parts by itself.
      const samePage = nextRoute === 'vision' && parseLocation(from, '').route === 'vision';
      if (!isPage(nextRoute) || samePage || from === pathname) {
        apply();
        shown.current = pathname;
        applyDocumentTitle(nextRoute, panel);
        return;
      }
      await ensure(nextRoute);
      share(pathname);
      transition(() => {
        flushSync(apply);
        shown.current = pathname;
        applyDocumentTitle(nextRoute, panel);
        arrive(pathname, from, saved);
      });
    };
    const onPop = () => void syncFromLocation();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Panel opened/closed through the UI: reflect it in the URL.
  // Open pushes a history entry (so Back closes the panel); close rewrites
  // in place (safe for deep-linked first entries — never navigates away).
  useEffect(() => {
    let prevPanel = useGame.getState().activeBuildingId;
    return useGame.subscribe((state) => {
      const panel = state.activeBuildingId;
      if (panel === prevPanel) return;
      prevPanel = panel;
      const loc = parseLocation(window.location.pathname, window.location.hash);
      if (loc.route === 'landing') return;
      if (loc.panel === panel) return; // change came from popstate — URL already matches
      if (panel) {
        window.history.pushState(null, '', pathFor(loc.route, panel));
      } else {
        window.history.replaceState(null, '', pathFor(loc.route, null));
      }
      applyDocumentTitle(loc.route, panel);
    });
  }, []);

  useEffect(() => {
    if (route !== 'explore') Audio.enterZone(null);
  }, [route]);

  // Audio boots from a user gesture only inside Exploration Mode — a
  // recruiter scanning Quick View shouldn't get surprise music.
  useEffect(() => {
    if (route !== 'explore') return;
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart'];
    const handler = () => {
      Audio.ensureStart();
      events.forEach((e) => window.removeEventListener(e, handler));
    };
    events.forEach((e) => window.addEventListener(e, handler, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, handler));
  }, [route]);

  // The 3D world chunk is heavy (three.js plus the island, about 1 MB), so it
  // is only preloaded when a visitor hovers its card on the home page.

  const navigate = (next: AppRoute) => {
    if (next === 'landing') {
      Audio.enterZone(null);
      void go('/');
      return;
    }
    useGame.getState().closeBuilding();
    if (next !== 'explore') Audio.enterZone(null);
    setRoute(next);
    window.history.pushState(null, '', pathFor(next, null));
    applyDocumentTitle(next, null);
  };

  if (route === 'explore') {
    return (
      <Suspense fallback={<WorldLoadingScreen />}>
        <ExploreRoute onBackHome={() => navigate('landing')} onOpenQuick={() => navigate('landing')} />
      </Suspense>
    );
  }

  if (route === 'character') {
    return (
      <Suspense fallback={<RouteLoadingScreen title="Loading character sheet..." subtitle="Pulling up the mascot turntable." />}>
        <CharacterRoute onBackHome={() => navigate('landing')} />
      </Suspense>
    );
  }

  // Nothing is drawn until the page's code has arrived, then all of it at once.
  const Page = loaded[route];
  if (!Page) return null;
  // A project page is rebuilt for each project. The other pages are one page each.
  if (route === 'work') return <Page key={path} slug={segments(path)[1]} />;
  return <Page key={route} />;
}
