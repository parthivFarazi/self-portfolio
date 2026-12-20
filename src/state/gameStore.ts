import { create } from 'zustand';
import type { BuildingId } from '@/data/buildings';

const VISITED_KEY = 'rw-visited';

function loadVisited(): Set<BuildingId> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(VISITED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function persistVisited(visited: Set<BuildingId>) {
  try {
    window.localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));
  } catch {
    /* private mode / quota — progress just won't persist */
  }
}

/**
 * Live per-frame player transform — deliberately NOT in the zustand store.
 *
 * The store's `playerPosition` is throttled (it only publishes once the player
 * has moved >0.01u) so that the HUD, minimap and prompts aren't re-rendered
 * 120 times a second. That throttling is right for React consumers and wrong
 * for the camera: reading a quantised, stale-by-a-frame position and
 * differentiating it to guess velocity produced a noisy estimate that showed
 * up directly as camera jitter while walking.
 *
 * This object is mutated in place every frame by Player and read by the
 * camera. No allocation, no staircase, and the camera gets the *actual*
 * velocity rather than a reconstruction of it.
 */
export const playerLive = {
  x: 0,
  y: 0,
  z: 0,
  /** World-units/second, straight from the movement integrator. */
  vx: 0,
  vz: 0,
};

interface GameState {
  playerPosition: [number, number, number];
  playerFacing: number;
  nearbyBuildingId: BuildingId | null;
  activeBuildingId: BuildingId | null;
  zoneLabel: string;
  /** Buildings whose panel has been opened at least once (persisted). */
  visited: Set<BuildingId>;
  setPlayerPosition: (p: [number, number, number]) => void;
  setPlayerFacing: (yaw: number) => void;
  setNearbyBuilding: (id: BuildingId | null) => void;
  openBuilding: (id: BuildingId) => void;
  closeBuilding: () => void;
  setZoneLabel: (label: string) => void;
  isPaused: () => boolean;
}

export const useGame = create<GameState>((set, get) => ({
  playerPosition: [0, 0, 0],
  playerFacing: 0,
  nearbyBuildingId: null,
  activeBuildingId: null,
  zoneLabel: 'Spawn Plaza',
  visited: loadVisited(),
  setPlayerPosition: (p) => set({ playerPosition: p }),
  setPlayerFacing: (yaw) => set({ playerFacing: yaw }),
  setNearbyBuilding: (id) => set({ nearbyBuildingId: id }),
  openBuilding: (id) => {
    const visited = new Set(get().visited);
    visited.add(id);
    persistVisited(visited);
    set({ activeBuildingId: id, visited });
  },
  closeBuilding: () => set({ activeBuildingId: null }),
  setZoneLabel: (label) => set({ zoneLabel: label }),
  isPaused: () => get().activeBuildingId !== null,
}));

if (typeof window !== 'undefined' && import.meta.env.DEV) {
  // @ts-expect-error debug bridge for preview MCP
  window.__game = useGame;
}
