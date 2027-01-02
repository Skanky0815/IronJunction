import { saxA8Styles } from '../../src/shared/saxon-a8';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { railwayIds } from '../../src/shared/railways';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  buyVehicle,
  purchasedVehicle,
  offerFor,
} from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { validateSave } from '../../src/persistence/save';
import { expect, it } from 'vitest';
import { a8Level } from '../../src/test-levels/levels/v';
import {
  a8Plates,
  a8Anchors,
  a8Class,
  a8TrackPose,
  placedA8,
} from '../../src/rendering/a8-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { nearest } from '../../src/simulation/geometry';

it('keeps buffers and wheel contacts on the same rigid chassis in both directions', () => {
  const state = a8Level(),
    edge = state.network.edges.bogen.geometry;
  for (const v of Object.values(state.vehicles).filter(
    (v) => v.model === a8Class(v.brakeCab).model,
  )) {
    const pose = a8TrackPose(state, v),
      parts = placedA8(v.brakeCab, pose.angle);
    const at = (key: string) => assemblyAnchor(parts, 'v', key)!;
    const a = at('buffer:-1:1'),
      b = at('buffer:1:1');
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(v.length);
    for (const e of [-1, 1]) {
      const p = at('axle:' + e);
      expect(
        nearest(edge, { x: p.x + pose.x, y: p.y + pose.y }).separation,
      ).toBeLessThan(0.06);
      expect(at('wheel:' + e + ':1').z).toBe(0);
    }
    expect(parts.filter((p) => p.id.includes(':wheel-spokes:'))).toHaveLength(
      4,
    );
    expect(parts.some((p) => p.id.includes(':brakes:'))).toBe(v.brakeCab);
    expect(parts.some((p) => p.id === 'v:brake-cab')).toBe(v.brakeCab);
  }
});

it.each([true, false])(
  'slides each A8 door along its own deck without shifting the running gear (cab %s)',
  (cab) => {
    const closed = a8Anchors(cab),
      open = a8Anchors(cab, { door: 1, hatch: 0 });
    const parts = placedA8(cab, 0, { door: 1, hatch: 0 });
    expect(open['axle:1'].x - open['axle:-1'].x).toBeCloseTo(4);
    expect(parts.filter((p) => p.id.startsWith('v:floor:'))).toHaveLength(2);
    for (const s of [-1, 1]) {
      expect(open['coupling:' + s]).toEqual(closed['coupling:' + s]);
      for (const i of [0, 1]) {
        const key = 'door:' + s + ':' + i;
        expect(parts.find((p) => p.id === 'v:' + key)?.position).toEqual(
          open[key],
        );
        expect(open[key].z).toBe(closed['cargo:' + i].z);
        expect((open[key].x - closed[key].x) * s).toBeGreaterThan(1.5);
        expect(closed[key].x).toBe(closed['cargo:' + i].x);
      }
    }
  },
);

it.each(railwayIds)(
  'offers both A8 variants from %s with matching mass and brakes',
  (administration) => {
    const state = createGame();
    const entries = wagonEntries().filter(
      (e) => e.title === 'V' && e.suppliers.includes(administration),
    );
    expect(entries).toHaveLength(1);
    const variants = entries[0].variants;
    expect(variants?.map((v) => v.brakeCab)).toEqual([false, true]);
    for (const [brakeCab, length, weight] of [
      [false, 8.25, 11.2],
      [true, 8.55, 12],
    ] as const) {
      const model = a8Class(brakeCab).model;
      expect(offerFor(model)?.suppliers).toContain(administration);
      buyVehicle(state, model, administration);
      const car = purchasedVehicle(state.purchases.at(-1)!);
      expect(car).toMatchObject({
        model,
        administration,
        brakeCab,
        length,
        weight,
        capacity: 15,
        load: 0,
      });
      expect(brakeEquipment(car).handWeight).toBe(brakeCab ? 10 : 0);
    }
    expect(validateSave(state)).toEqual(state);
  },
);

it.each([true, false])(
  'rotates all A8 hatches outward about fixed hinges (cab %s)',
  (cab) => {
    const anchors = a8Anchors(cab);
    for (const hatch of [0, 0.5, 1]) {
      const parts = placedA8(cab, 0, { door: 0, hatch });
      const leaves = parts.filter((p) => p.id.startsWith('v:hatch:'));
      expect(leaves).toHaveLength(22);
      for (const leaf of leaves) {
        expect(leaf.position).toEqual(anchors[leaf.id.slice(2)]);
        const face = leaf.shapes[0];
        if (face.kind !== 'surface') throw Error(leaf.id);
        const top = face.points[0],
          bottom = face.points[3];
        const dy = (bottom.y - top.y) * Math.sign(leaf.position.y);
        const dz = bottom.z - top.z;
        expect(Math.hypot(dy, dz)).toBeCloseTo(0.23);
        expect(Math.atan2(dy, -dz)).toBeCloseTo((hatch * 110 * Math.PI) / 180);
      }
    }
  },
);
it.each(saxA8Styles)(
  'keeps Saxon A8 orders distinct with crew and rolling axles for $key',
  ({ model, number }) => {
    const state = createGame();
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(state, model, 'sachsen');
      const v = purchasedVehicle(state.purchases.at(-1)!);
      const serial = String(Number(number) + 2 * i);
      expect(v.number).toBe('Vemgz ' + serial);
      expect(a8Plates(v)[0].caption?.lines).toEqual([serial, 'Vemgz']);
      expect(axlesOf(v)).toEqual([-2, 2]);
      expect(brakeEquipment(v).handWeight).toBe(10);
      expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
      for (const end of [-1, 1] as const)
        expect(shunterAnchor(v, end)).toEqual(
          a8Anchors(true)['shunter:' + end],
        );
    }
    expect(validateSave(state)).toEqual(state);
  },
);
