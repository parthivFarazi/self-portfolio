import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sky } from './Sky';
import { Island } from './Island';
import { Plaza } from './Plaza';
import { Buildings, preloadAllBuildings } from './buildings/Buildings';
import { Decorations } from './decorations/Decorations';
import { Atmosphere } from './atmosphere/Atmosphere';
import { Player } from './Player';
import { IsometricCamera } from './IsometricCamera';
import { Lighting } from './lighting';
import { useGame } from '@/state/gameStore';

// Lazy — keeps the postprocessing stack out of the main explore chunk so
// the world renders its first frame before the composer code arrives.
const PostFX = lazy(() => import('./PostFX'));

/**
 * A frame tick that still resolves while the document is hidden.
 *
 * rAF callbacks are only queued against a *rendering opportunity*, and a
 * hidden document never gets one — so a load that begins in a background tab,
 * or on a phone that locks mid-load, parks every rAF in the readiness chain
 * indefinitely and the loading screen never lifts. setTimeout keeps running
 * when hidden, so whichever fires first wins.
 */
// Longest the loading screen may wait on the full preload + shader-compile
// path before revealing the world regardless. Fast connections finish the
// real chain well inside this and never hit it.
const REVEAL_CAP_MS = 2500;

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    requestAnimationFrame(finish);
    window.setTimeout(finish, 32); // ~2 frames at 60fps
  });
}

export function Scene({ onReady }: { onReady?: () => void }) {
  const liteWorld = useMemo(() => {
    // ?lite=1 / ?lite=0 lets you force lite-world on/off for testing
    // the post-processing path at small viewports. Otherwise auto-detect.
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('lite') === '1') return true;
    if (qs.get('lite') === '0') return false;
    return window.matchMedia('(pointer: coarse), (max-width: 767px)').matches;
  }, []);
  // min(devicePixelRatio, 2) — the shipped standard (r3f's own default) and
  // the perceptual knee: at DPR 2 a 1px detail gets two integer samples on a
  // 3x screen (true-retina density); the old 1.5 cap meant fractional
  // sampling + a 2x bilinear upscale = visibly jagged details and soft text.
  // If a device can't hold frame rate, the PerformanceMonitor ratchets down.
  const [adaptiveCap, setAdaptiveCap] = useState(2);
  // `?dpr=1.5` pins render resolution and disables the adaptive ratchet —
  // for deterministic quality/perf A/B on real devices and the simulator.
  const forcedDpr = useMemo(() => {
    const v = parseFloat(new URLSearchParams(window.location.search).get('dpr') ?? '');
    return Number.isFinite(v) ? Math.min(Math.max(v, 0.5), 3) : null;
  }, []);
  const autoDpr = useClampedDevicePixelRatio(adaptiveCap);
  const dpr = forcedDpr ?? autoDpr;
  // The ratchet only starts judging once loading turbulence is over.
  const [monitorArmed, setMonitorArmed] = useState(false);

  return (
    <Canvas
      shadows={!new URLSearchParams(window.location.search).get('noshadow')}
      dpr={dpr}
      gl={{
        // All rendering goes through the EffectComposer's offscreen target
        // (desktop AND mobile), so the canvas's own MSAA buffer is never
        // seen — the composer's multisampling does the AA.
        antialias: false,
        powerPreference: 'high-performance',
        // The composer's <ToneMapping> owns ACES on every tier — keep the
        // renderer linear so we don't double-tone-map.
        toneMapping: THREE.NoToneMapping,
        // Bumped to 1.2 — the composer's ToneMapping effect reads the
        // renderer's exposure value via the standard three.js shader chunk,
        // so this still warms/lifts the pass.
        toneMappingExposure: 1.2,
      }}
      onCreated={({ gl, scene, camera }) => {
        gl.setPixelRatio(dpr);
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
        if (import.meta.env.DEV) {
          (window as any).__r3f = { gl, scene, camera };
        }
        // Arm the perf monitor only after load + a settle window — the frame
        // dips of shader compilation and chunk mounts must never count as
        // "this device is slow".
        const arm = () => window.setTimeout(() => setMonitorArmed(true), 4000);
        if (onReady) {
          // Hold the loading screen until every building chunk has loaded
          // AND its shaders have compiled (KHR_parallel_shader_compile —
          // ~99% iOS support). Otherwise the chunks land during the first
          // seconds of play and each first-draw compile drops frames.
          let revealed = false;
          const reveal = () => {
            if (revealed) return;
            revealed = true;
            onReady();
          };
          const ready = () => nextFrame().then(nextFrame).then(reveal);
          preloadAllBuildings()
            // Two frames so the loaded components actually mount.
            .then(() => nextFrame().then(nextFrame))
            .then(() => gl.compileAsync(scene, camera))
            .then(ready, ready)
            .finally(arm);
          // Don't hold the world hostage to the slowest of ~15 building
          // chunks. Whichever wins, the Buildings dispatcher already draws a
          // Placeholder for anything whose chunk hasn't landed, so revealing
          // early costs a few seconds of simple shapes — not a broken world —
          // and beats staring at a spinner on a slow connection.
          window.setTimeout(reveal, REVEAL_CAP_MS);
        } else {
          arm();
        }
      }}
    >
      <RendererQuality dpr={dpr} />
      <FrameloopGovernor />
      {/* Adaptive ratchet — DOWNWARD ONLY, deliberately.
          Changing the cap calls gl.setPixelRatio + setSize, which reallocates
          the drawing buffer and every render target: a hard hitch, mid-walk.
          With a two-way ratchet a machine sitting near the 52-58 bound would
          decline, recover past 58, incline straight back, sag again — a stable
          oscillation whose every step was one of those reallocations. That
          read as constant shake while moving. Climbing back is not worth it:
          once a device has shown it cannot hold the frame rate at a given
          resolution, staying put is the correct answer for the rest of the
          session, and a reload restores full DPR.
          Shave render resolution rather than changing the art. Mounted only
          AFTER the world has loaded and settled — the dips during shader
          compilation / chunk mounts used to flipflop the monitor into its
          fallback, permanently pinning phones at the DPR floor while the
          steady-state ran 60fps with headroom to spare. Floor is 1.5 (not
          1.25): below that, a 3x phone screen reads visibly pixelated, and
          the only devices that ever sink that far are rAF-capped (Low Power
          Mode), where lower DPR can't raise the frame rate anyway. */}
      {monitorArmed && forcedDpr === null && (
        <PerformanceMonitor
          bounds={() => [52, 58]}
          ms={250}
          iterations={7}
          flipflops={6}
          onDecline={() => setAdaptiveCap((cap) => Math.max(1.5, cap - 0.25))}
          onFallback={() => setAdaptiveCap(1.5)}
        />
      )}
      <IsometricCamera />
      <Lighting liteWorld={liteWorld} />
      {/* Warm horizon fog — softens the island edge into the peach sky. */}
      <fog attach="fog" args={['#f4b87a', 110, 280]} />

      <Sky />
      {/* Clouds, petals, fireflies, birds, distant islands — ~50 instanced
          meshes. Cheap everywhere, and most of the world's life; phones get
          it too. */}
      <Atmosphere />
      <Island liteWorld={liteWorld} />
      <Plaza />
      <Buildings liteWorld={liteWorld} />
      <Decorations />
      <Player />
      {/* Hero-match post-processing — bloom + saturation + vignette + ACES.
          This is most of the "vibrant" look, so phones run it too, in a
          trimmed pass (smaller bloom kernel, 2x MSAA) at capped DPR. */}
      {!new URLSearchParams(window.location.search).get('nopost') && (
      <Suspense fallback={null}>
        <PostFX lite={liteWorld} />
      </Suspense>
      )}
    </Canvas>
  );
}

function getClampedDevicePixelRatio(max: number) {
  if (typeof window === 'undefined') return 1;
  return Math.min(Math.max(window.devicePixelRatio || 1, 1), max);
}

function useClampedDevicePixelRatio(max: number) {
  const [dpr, setDpr] = useState(() => getClampedDevicePixelRatio(max));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => setDpr(getClampedDevicePixelRatio(max));
    const viewport = window.visualViewport;

    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    viewport?.addEventListener('resize', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      viewport?.removeEventListener('resize', update);
    };
  }, [max]);

  return dpr;
}

// Frames still to render once a panel opens — lets the world settle behind
// the overlay (and guarantees a deep-linked panel still gets its first
// rendered frame on initial load) before the loop parks.
const PANEL_SETTLE_FRAMES = 2;

/**
 * Halts the render loop while a full-screen building panel covers the world
 * and resumes it on close — no point burning GPU frames nobody can see.
 */
function FrameloopGovernor() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  const clock = useThree((s) => s.clock);
  const settleFrames = useRef(PANEL_SETTLE_FRAMES);

  useEffect(
    () =>
      useGame.subscribe((state, prev) => {
        if ((state.activeBuildingId === null) === (prev.activeBuildingId === null)) return;
        if (state.activeBuildingId === null) {
          // Panel closed — resume. setFrameloop resets the shared clock, so
          // carry elapsedTime across to keep ambient animation phases steady.
          const elapsed = clock.elapsedTime;
          setFrameloop('always');
          clock.elapsedTime = elapsed;
          invalidate();
        } else {
          // Panel opened — arm the countdown; the useFrame below parks us.
          settleFrames.current = PANEL_SETTLE_FRAMES;
        }
      }),
    [clock, invalidate, setFrameloop],
  );

  useFrame(() => {
    if (useGame.getState().activeBuildingId === null) return;
    settleFrames.current -= 1;
    if (settleFrames.current > 0) return;
    // This frame still completes its render before the loop stops.
    const elapsed = clock.elapsedTime;
    setFrameloop('never');
    clock.elapsedTime = elapsed;
  });

  return null;
}

function RendererQuality({ dpr }: { dpr: number }) {
  const { gl, size } = useThree();

  useEffect(() => {
    gl.setPixelRatio(dpr);
    gl.setSize(size.width, size.height, false);
  }, [dpr, gl, size.height, size.width]);

  return null;
}
