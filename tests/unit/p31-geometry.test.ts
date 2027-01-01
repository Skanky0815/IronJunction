import { describe, expect, it } from 'vitest';
import { P1, P2, P31, P32 } from '../../src/shared/s1-geometry';
import {
  placedP31Parts,
  placedP1Parts,
  placedP1MovingParts,
  placedP2Parts,
  placedP32Parts,
  placedP2MovingParts,
  placedP32MovingParts,
  placedP31MovingParts,
  isS1MovingPart,
} from '../../src/rendering/s1-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import {
  p1Vehicle,
  p2Vehicle,
  p31Vehicle,
  p32Vehicle,
} from '../../src/review/s3-vehicle';
import { axlesOf } from '../../src/ui/sound/rolling-hearing';

describe.each([
  ['p31', P31, p31Vehicle, placedP31Parts, placedP31MovingParts],
  ['p1', P1, p1Vehicle, placedP1Parts, placedP1MovingParts],
  ['p2', P2, p2Vehicle, placedP2Parts, placedP2MovingParts],
  ['p32', P32, p32Vehicle, placedP32Parts, placedP32MovingParts],
] as const)('%s', (key, gear, make, place, move) => {
  it('verbindet die Lok mit Personal, Vorräten und den sechs hörbaren Achsen', () => {
    const parts = place(),
      vehicle = make();
    const engine = (name: string) =>
      assemblyAnchor(parts, key + ':engine', name)!;
    const tender = (name: string) =>
      assemblyAnchor(parts, key + ':tender', name)!;
    expect(engine('crew:driver').y).toBeGreaterThan(0);
    expect(engine('crew:fireman').y).toBeLessThan(0);
    expect(tender('shunter:1').x).toBeGreaterThan(tender('shunter:-1').x);
    expect(engine('sand:front')).toMatchObject(gear.sand);
    expect(tender('water:center')).toMatchObject(gear.water);
    expect(tender('coal:fill')).toMatchObject(gear.coal);
    expect(
      engine('buffer:front:left').x - tender('buffer:rear:left').x,
    ).toBeCloseTo(vehicle.length);
    expect(steamPoints(vehicle).radius).toBeCloseTo(
      engine('motion:drive-axle').z,
    );
    expect(axlesOf({ ...vehicle, facing: 1 })).toEqual(
      [0, 1, 2]
        .map((i) => tender('axle:tender:' + i).x)
        .concat([0, 1, 2].map((i) => engine('axle:engine:' + i).x)),
    );
  });

  it('animiert Fahrwerk, Türen und Deckel der Lok', () => {
    const rest = place().filter(isS1MovingPart);
    const moved = move(
      0,
      { rotation: 1, water: 1, sand: 1, door: 1, tenderDoors: 1 },
      'model',
    );
    for (const id of [
      'coupling-rods:1',
      'connecting-rod:-1',
      'water-lid',
      'sand-lid',
      'smokebox-door',
      'tender-door:1',
    ]) {
      const part = rest.find((p) => p.id === key + ':' + id);
      expect(part, id).toBeDefined();
      const next = moved.find((p) => p.id === part!.id);
      expect(next, id).toBeDefined();
      expect(next).not.toEqual(part);
    }
  });
});
