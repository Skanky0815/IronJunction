import { exhaustBeats } from '../../shared/exhaust-beats';
import { VIB } from '../../shared/vib-geometry';
import { WT5 } from '../../shared/wt5-geometry';
import type { Consist, GameState, Vehicle } from '../../shared/types';
import { steamPoints } from '../../rendering/steam/steam-points';
import { working } from '../../simulation/locomotive-condition';
import { vehiclePoses } from '../../simulation/track';
import { placeSound, type Ears, type Placement } from './sound-ears';
import type { ExhaustKind } from './synth/exhaust-take';

export type AudibleLoco = {
  id: string;
  kind: ExhaustKind;
  placement: Placement;
  speed: number;
  effort: number;
  drainThrottle?: number;
  travelled: number;
  beatMeters: number;
  beatsPerTurn?: number;
};

const EXPRESS_RADIUS = 0.8;
const TANK_LENGTH = 11.5;
const CRUISING_EFFORT = 0.35;
const STEADY = 0.01;

export function exhaustKind(v: Pick<Vehicle, 'model' | 'length'>): ExhaustKind {
  if (
    v.model === 'Sächsische IV T' ||
    v.model === 'Preußische T 4.3' ||
    v.model === 'Preußische T 6' ||
    v.model === 'Preußische T 5.2' ||
    v.model === 'Oldenburgische T 5.1' ||
    v.model === 'Preußische T 5.1' ||
    v.model === VIB.model ||
    v.model === WT5.model
  )
    return 'tank';
  if (
    v.model === 'Preußische P 6' ||
    v.model === 'Sächsische XII H2' ||
    steamPoints(v).radius >= EXPRESS_RADIUS
  )
    return 'express';
  return v.length < TANK_LENGTH ? 'tank' : 'goods';
}

export function locoEffort(c: Consist) {
  if (c.speed === 0) return 0;
  if (c.cab) return c.cab.throttle / 100;
  if (c.acceleration > STEADY) return 1;
  return c.acceleration < -STEADY ? 0 : CRUISING_EFFORT;
}

function heard(v: Vehicle, c: Consist, placement: Placement): AudibleLoco {
  const beats = exhaustBeats(v.model);
  return {
    id: v.id,
    kind: exhaustKind(v),
    placement,
    speed: c.speed,
    effort: locoEffort(c),
    drainThrottle: c.cab
      ? c.cab.drainsOpen
        ? c.cab.throttle / 100
        : 0
      : undefined,
    travelled: v.mileage * 1000,
    beatsPerTurn: beats,
    beatMeters: (2 * Math.PI * steamPoints(v).radius) / beats,
  };
}

export function audibleLocos(
  state: GameState,
  ears: Ears,
  poses = vehiclePoses(state),
): AudibleLoco[] {
  const consists = new Map(state.consists.map((c) => [c.id, c]));
  return poses.flatMap((pose) => {
    const v = state.vehicles[pose.id];
    if (!working(v) || pose.offstage) return [];
    const c = consists.get(pose.consistId)!;
    const placement = placeSound(ears, pose);
    return placement.gain ? heard(v, c, placement) : [];
  });
}
