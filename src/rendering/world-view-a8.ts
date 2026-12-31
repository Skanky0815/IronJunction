import type { GameState, Vehicle } from '../shared/types';
import { wagonDoorLayers } from './wagon-door-layers';
import { doorOrigin } from './a8-body';
import { decks } from './a8-hatches';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { a8Bounds, a8Plates, a8TrackPose, placedA8 } from './a8-model';
import { wagonLegends } from './goods-wagon-lettering';
import { omkPalette } from './omk-paint';
import { rigidWagonScene } from './world-view-rigid-wagon';

function handling(v: Vehicle, s: GameState) {
  return s.orders.some(
    (o) =>
      o.vehicleId === v.id && o.phase === 'working' && o.commodity === 'Vieh',
  );
}
export function createWorldA8(materials: MaterialPalette, wheels: WheelPhases) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'v',
    parts,
    doors: (...args) =>
      wagonDoorLayers(
        (side, deck, open) => ({
          origin: doorOrigin(side, decks[deck], open),
          yaw: 0,
        }),
        ...args,
      ),
    pose: a8TrackPose,
    bounds: a8Bounds,
    appearance: (v, s) =>
      [
        v.model,
        v.administration,
        v.number,
        v.brakeCab,
        v.load > 0,
        handling(v, s),
      ].join('/'),
    lettering: (object, v) =>
      wagonLegends(object, 0, false, a8Plates(v)).mount(),
  });
}

function parts(v: Vehicle, s: GameState) {
  const parts = placedA8(v.brakeCab, 0, undefined, v.model, v.load > 0);
  return handling(v, s)
    ? parts.filter((p) => !/^v:sheep:0:-?1:[34]$/.test(p.id))
    : parts;
}
