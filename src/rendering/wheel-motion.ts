import { SSML_GEOMETRY } from '../shared/ssml-geometry';
import type { GameState, Vehicle } from '../shared/types';

export const WAGON_WHEEL_RADIUS = 0.5;

type Track = { phase: number; mileage: number; moved: boolean };

export type WheelPhases = {
  phase: (id: string) => number;
  moved: (id: string) => boolean;
};

export function wheelStep(
  phase: number,
  metres: number,
  facing: number,
  radius = WAGON_WHEEL_RADIUS,
) {
  return (phase - (Math.max(0, metres) * facing) / radius) % (2 * Math.PI);
}

function advance(track: Track, v: Vehicle) {
  const metres = Math.max(0, v.mileage - track.mileage) * 1000;
  track.mileage = v.mileage;
  track.moved = metres > 0;
  if (track.moved)
    track.phase = wheelStep(
      track.phase,
      metres,
      v.facing,
      v.model === SSML_GEOMETRY.model
        ? SSML_GEOMETRY.wheelRadius
        : WAGON_WHEEL_RADIUS,
    );
}

export function createWheelPhases() {
  const tracks = new Map<string, Track>();
  const phases: WheelPhases = {
    phase: (id) => tracks.get(id)?.phase ?? 0,
    moved: (id) => tracks.get(id)?.moved ?? false,
  };
  return {
    ...phases,
    advance(s: GameState) {
      for (const id of tracks.keys()) if (!s.vehicles[id]) tracks.delete(id);
      for (const v of Object.values(s.vehicles)) {
        const track = tracks.get(v.id);
        if (track) advance(track, v);
        else tracks.set(v.id, { phase: 0, mileage: v.mileage, moved: false });
      }
      return phases;
    },
  };
}
