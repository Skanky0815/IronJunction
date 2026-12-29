import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { stationKeys } from '../../src/shared/district';
import { roadCrossings } from '../../src/rendering/road-crossing-site';
import {
  closingBarriers,
  type Barriers,
} from '../../src/ui/sound/crossing-closing';
import { level as occupied } from '../../src/test-levels/levels/e2e-strassenschranke';
import { level as free } from '../../src/test-levels/levels/e2e-strassenschranke-frei';

const STEP = 0.5;

it('läutet, solange sich die Schranke schließt, und sonst nicht', () => {
  const s = free.build();
  const train = occupied.build();
  let barriers: Barriers = [];
  let driven = 0;
  const listen = (seconds: number) => {
    let rung = 0;
    for (let t = 0; t < seconds; t += STEP) {
      s.time += STEP;
      const now = closingBarriers(barriers, s);
      barriers = now.barriers;
      driven += now.moving.length * STEP;
      rung += now.closing.length * STEP;
    }
    return rung;
  };
  expect(listen(5)).toBe(0);
  s.consists = train.consists.map((c) => ({ ...c, head: 20 }));
  s.vehicles = train.vehicles;
  const rung = listen(20);
  expect(rung).toBeGreaterThan(10);
  expect(rung).toBeLessThanOrEqual(12);
  expect(driven).toBe(rung);
  driven = 0;
  s.consists = [];
  expect(listen(20)).toBe(0);
  expect(driven).toBeGreaterThan(10);
  expect(driven).toBeLessThanOrEqual(12);
});

const guarded = stationKeys.filter(
  (id) => roadCrossings(startStation(id).network).length,
);

it('kennt die Schranken der Stationen', () => {
  expect(guarded.length).toBeGreaterThan(0);
});

it.each(guarded)('läutet in %s, wenn ein Fahrzeug den Block belegt', (id) => {
  const s = startStation(id);
  s.consists = s.consists.slice(0, 1);
  const [{ site }] = roadCrossings(s.network);
  const [engine] = s.consists[0].vehicleIds;
  const open = closingBarriers([], s).barriers;
  Object.assign(s.consists[0], {
    vehicleIds: [engine],
    path: [{ edgeId: site.edgeId, direction: 1 }],
    head: site.distance - site.width / 2 - 2,
    offstage: undefined,
  });
  s.time += STEP;
  expect(closingBarriers(open, s).closing).toHaveLength(1);
});
