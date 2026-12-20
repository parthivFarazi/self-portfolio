import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { Vector3, MathUtils, Matrix4, Quaternion } from 'three';
import {
  CAMERA_DISTANCE,
  CAMERA_LERP,
  CAMERA_PITCH_DEG,
  CAMERA_YAW_DEG,
  CAMERA_ZOOM,
} from '@/constants/world';
import { playerLive } from '@/state/gameStore';
import { BUILDINGS, getVisualTopY, footprintHalfExtents, type BuildingDef } from '@/data/buildings';

// Honor OS-level reduced-motion — read once; it zeroes the breathing below.
const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Phase 4 polish — gentle "handheld" breathing on the camera target Y, and a
// soft zoom-in when the player approaches any building edge.
const BREATH_FREQ = 0.1;            // Hz
const BREATH_AMPLITUDE = REDUCED_MOTION ? 0 : 0.05;  // ±0.05 units
// Look-ahead: the frame drifts a touch toward where you're walking, so the
// player sees more of where they're going than where they've been. Zeroed
// under reduced-motion.
const LOOKAHEAD_PER_SPEED = 0.16;   // u of lead per u/s of velocity
const LOOKAHEAD_MAX = 1.6;          // cap (u)
const LOOKAHEAD_LERP = 2.6;         // smoothing rate (per second)
const APPROACH_DISTANCE = 5;        // u from building edge
const APPROACH_ZOOM_MULT = 1.10;    // ~10% closer
const MOBILE_APPROACH_ZOOM_MULT = 1.04;
const ZOOM_LERP = 2.2;              // smoothing rate (per second)

// footprintHalfExtents allocates a fresh object — precompute once; this
// runs for every building every frame.
const HALF_EXTENTS = new Map(BUILDINGS.map((b) => [b.id, footprintHalfExtents(b)]));
const VISUAL_TOP = new Map(BUILDINGS.map((b) => [b.id, getVisualTopY(b)]));

function distanceToBuildingEdge(px: number, pz: number, b: BuildingDef): number {
  const fp = HALF_EXTENTS.get(b.id);
  if (!fp) return Math.hypot(px - b.position[0], pz - b.position[2]);
  const dx = Math.max(0, Math.abs(px - b.position[0]) - fp.halfX);
  const dz = Math.max(0, Math.abs(pz - b.position[2]) - fp.halfZ);
  return Math.hypot(dx, dz);
}

const pitch = (CAMERA_PITCH_DEG * Math.PI) / 180;
const yaw = (CAMERA_YAW_DEG * Math.PI) / 180;

// Camera offset relative to target. Looking down-and-in from +x, +y, +z octant.
const OFFSET = new Vector3(
  Math.cos(pitch) * Math.sin(yaw) * CAMERA_DISTANCE,
  Math.sin(pitch) * CAMERA_DISTANCE,
  Math.cos(pitch) * Math.cos(yaw) * CAMERA_DISTANCE,
);

// The one true isometric orientation, derived once from OFFSET. This is exactly
// the rotation the old lookAt() produced when the camera had settled — so the
// framing is unchanged — but holding it constant is what stops the projection
// shearing while the camera is catching up to a moving player.
const ISO_QUATERNION = new Quaternion().setFromRotationMatrix(
  new Matrix4().lookAt(OFFSET, new Vector3(0, 0, 0), new Vector3(0, 1, 0)),
);

// Vertical bias config — when player is near a tall building, lift the camera
// target Y so the upper portions stay in the orthographic frustum.
const BIAS_THRESHOLD = 12;   // tops below this height don't trigger bias
const BIAS_DAMP = 0.40;      // how much of (top - threshold) to apply at the closest
const BIAS_FALLOFF = 22;     // beyond this many units from a building, bias = 0
const BIAS_LERP = 3.5;       // how quickly the bias eases (per second)

function responsiveZoomMultiplier(width: number, height: number): number {
  if (width >= 768) return 1;
  const aspect = width / Math.max(height, 1);
  // Portrait phones pull back ~20% further than before so neighbouring
  // buildings actually enter the frame from spawn — the desktop's sense of
  // "a place with landmarks" instead of an empty lawn.
  return MathUtils.clamp(0.42 + aspect * 0.45, 0.58, 0.9);
}

export function IsometricCamera() {
  const { size } = useThree();
  const camRef = useRef<any>(null);
  const target = useRef(new Vector3());
  const desired = useRef(new Vector3());
  const biasY = useRef(0);
  const zoomCurrent = useRef(CAMERA_ZOOM * responsiveZoomMultiplier(size.width, size.height));
  const lookAhead = useRef({ x: 0, z: 0 });

  useFrame((state, rawDelta) => {
    if (!camRef.current) return;
    // Clamp exactly as Player.tsx does. When the two disagreed about how much
    // time had passed, every frame spike made the camera mis-scale its own
    // smoothing against a step the player had already clamped — a lurch on
    // each hitch, worst in Chrome where frame pacing on a 120Hz display is far
    // more variable than Safari's.
    const delta = Math.min(rawDelta, 0.05);
    // Live transform, not the throttled store copy. See playerLive.
    const px = playerLive.x;
    const py = playerLive.y;
    const pz = playerLive.z;

    // Compute the desired bias: max across nearby tall buildings, weighted by
    // proximity. Cosine falloff so it eases in/out smoothly with distance.
    let wantBias = 0;
    let nearestEdge = Infinity;
    for (const b of BUILDINGS) {
      const top = VISUAL_TOP.get(b.id)!;
      const dx = px - b.position[0];
      const dz = pz - b.position[2];
      const d = Math.hypot(dx, dz);
      if (top > BIAS_THRESHOLD && d < BIAS_FALLOFF) {
        const t = 1 - d / BIAS_FALLOFF;
        const weight = 0.5 - 0.5 * Math.cos(t * Math.PI); // smoothstep-ish
        const candidate = (top - BIAS_THRESHOLD) * BIAS_DAMP * weight;
        if (candidate > wantBias) wantBias = candidate;
      }
      // Approach-zoom edge distance — independent of bias logic.
      const edge = distanceToBuildingEdge(px, pz, b);
      if (edge < nearestEdge) nearestEdge = edge;
    }
    // Smooth ease toward wantBias so transitions aren't snappy.
    biasY.current = MathUtils.damp(biasY.current, wantBias, BIAS_LERP, delta);

    // Approach-zoom: lerp camera.zoom up when close to a building edge.
    const tZoom = MathUtils.clamp(
      (APPROACH_DISTANCE - nearestEdge) / APPROACH_DISTANCE,
      0,
      1,
    );
    // Narrow portrait viewports need more world visible around the player.
    // Drei's OrthographicCamera zooms in CSS-pixel space, so lower zoom shows
    // more map without changing building placement or the isometric angle.
    const viewportZoomMult = responsiveZoomMultiplier(size.width, size.height);
    const approachZoomMult = size.width < 768 ? MOBILE_APPROACH_ZOOM_MULT : APPROACH_ZOOM_MULT;
    const targetZoom = CAMERA_ZOOM * viewportZoomMult * (1 + (approachZoomMult - 1) * tZoom);
    zoomCurrent.current = MathUtils.damp(
      zoomCurrent.current,
      targetZoom,
      ZOOM_LERP,
      delta,
    );
    camRef.current.zoom = zoomCurrent.current;

    // Subtle "handheld" breathing — gentle Y wobble on the look-at target.
    const breath = Math.sin(state.clock.getElapsedTime() * BREATH_FREQ * 2 * Math.PI)
      * BREATH_AMPLITUDE;

    // Look-ahead from the player's ACTUAL velocity. This used to differentiate
    // the published position — (px - prevX) / delta — where the numerator was
    // last frame's displacement quantised to 0.01u steps and the denominator
    // was this frame's delta. Any frame-time variance made that ratio swing
    // wildly, and it steers the camera's target, so the noise was visible as
    // jitter. The integrator's own velocity has none of that.
    const wantX = REDUCED_MOTION
      ? 0
      : MathUtils.clamp(playerLive.vx * LOOKAHEAD_PER_SPEED, -LOOKAHEAD_MAX, LOOKAHEAD_MAX);
    const wantZ = REDUCED_MOTION
      ? 0
      : MathUtils.clamp(playerLive.vz * LOOKAHEAD_PER_SPEED, -LOOKAHEAD_MAX, LOOKAHEAD_MAX);
    lookAhead.current.x = MathUtils.damp(lookAhead.current.x, wantX, LOOKAHEAD_LERP, delta);
    lookAhead.current.z = MathUtils.damp(lookAhead.current.z, wantZ, LOOKAHEAD_LERP, delta);

    target.current.set(
      px + lookAhead.current.x,
      py + 1 + biasY.current + breath,
      pz + lookAhead.current.z,
    );
    desired.current.copy(target.current).add(OFFSET);

    // Exponential damping, not `delta * K`. The linear form is frame-rate
    // DEPENDENT: at 120fps it smooths far less per second than at 40fps, so on
    // a display whose frame times alternate the follow distance breathes in and
    // out — read as the world sliding under you. 1 - e^(-K·dt) is the correct
    // frame-rate independent form and is identical when frame times are steady.
    const t = 1 - Math.exp(-CAMERA_LERP * delta);
    camRef.current.position.lerp(desired.current, t);
    // Orientation is FIXED — never lookAt(). The camera position lerps, so
    // while the player is moving it always trails `desired`, which means
    // (position - target) is tilted away from OFFSET. lookAt() turned that lag
    // into a per-frame rotation of up to ~2 degrees, and on an ORTHOGRAPHIC
    // camera any rotation shears the whole projection: every building in the
    // world leaned back and forth in time with walking, then settled the
    // instant you stopped. An isometric view must only ever translate.
    camRef.current.quaternion.copy(ISO_QUATERNION);
    camRef.current.updateProjectionMatrix();
  });

  // Reasonable frustum derived from zoom; drei recomputes on resize.
  const aspect = size.width / size.height;
  const halfH = CAMERA_DISTANCE / CAMERA_ZOOM;
  const halfW = halfH * aspect;
  void halfW;

  return (
    <OrthographicCamera
      ref={camRef}
      makeDefault
      zoom={CAMERA_ZOOM}
      near={0.1}
      far={1200}
      position={[OFFSET.x, OFFSET.y, OFFSET.z]}
    />
  );
}
