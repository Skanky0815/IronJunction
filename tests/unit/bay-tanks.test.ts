import { expect, it } from 'vitest';
import { bayTanks, bayTankStudies } from '../../src/shared/bay-tanks';
import { bayTankVehicle } from '../../src/test-levels/bay-tank-vehicle';
import { placedKessel } from '../../src/rendering/kessel-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { bayTankScene } from '../../src/review/asset-lab-bay-tanks';
import { kesselPlates } from '../../src/rendering/kessel-plate';

it.each(bayTanks)(
  '$number keeps the drawing dimensions in either orientation',
  (t) => {
    const v = bayTankVehicle(t);
    expect(vehicleKind(v)).toBe('kessel');
    expect(wagonClass(v.model)?.capacity).toBe(v.capacity);
    expect(v.capacity).toBe(t.cab ? 10 : 10.5);
    expect(axlesOf(v)).toEqual([-1.825, 1.825]);
    expect(
      kesselPlates(v.brakeCab, v.number, v.model).some((p) =>
        p.caption?.lines.includes(t.number),
      ),
    ).toBe(true);
    for (const facing of [-1, 1]) {
      const angle = facing === 1 ? 0 : Math.PI;
      const parts = placedKessel(v.brakeCab, angle, v.number, v.model);
      expect(
        parts.filter((p) => p.id.startsWith('kessel:bay-shell:')),
      ).toHaveLength(t.sheet === '401' ? 1 : 2);
      expect(parts.some((p) => p.id === 'kessel:bay-cab')).toBe(
        t.sheet === '401',
      );
      for (const e of [-1, 1]) {
        const x = facing * e * 4.112;
        expect(
          assemblyAnchor(parts, 'kessel', 'couplingTrigger:' + e)!.x,
        ).toBeCloseTo(x, 6);
        expect(assemblyAnchor(parts, 'kessel', 'axle:' + e)!.x).toBeCloseTo(
          facing * e * 1.825,
          6,
        );
        for (const s of [-1, 1])
          expect(
            assemblyAnchor(parts, 'kessel', `buffer:${e}:${s}`)!.x,
          ).toBeCloseTo(x, 6);
      }
    }
  },
);
it.each(bayTanks)(
  '$number connects one hose on the selected side during the preview',
  (t) => {
    for (const value of ['doorLeft', 'doorRight'] as const)
      for (const elapsed of [0, 4, 8]) {
        const scene = bayTankScene(t, Math.PI, {
          value,
          elapsed,
          swingDirection: 'auto',
        });
        const hoses = scene.filter((p) => p.id === 'kessel:bay-hose');
        expect(hoses).toHaveLength(elapsed === 4 ? 1 : 0);
        if (!hoses.length) continue;
        const joint = hoses[0].shapes[0];
        if (joint.kind !== 'tube') throw new Error(t.number);
        const side = value === 'doorLeft' ? -1 : 1;
        const outlet = assemblyAnchor(scene, 'kessel', 'outlet:' + side)!;
        expect(joint.from.x).toBeCloseTo(-outlet.x);
        expect(joint.from.y).toBeCloseTo(-outlet.y);
        expect(joint.from.z).toBeCloseTo(outlet.z);
      }
  },
);

it('keeps the Berlin inscription in the lab and preserves the Macholl geometry', () => {
  const [krausser, macholl, berlin] = bayTankStudies;
  expect(bayTanks).toEqual([krausser, macholl]);
  expect(berlin.number).toBe(macholl.number);
  const parts = (t: typeof berlin) => placedKessel(t.cab, 0, t.number, t.model);
  expect(parts(berlin)).toEqual(parts(macholl));
  for (const t of bayTankStudies) {
    const plates = kesselPlates(t.cab, t.number, t.model);
    expect(plates.filter((p) => p.mark === 'bayern')).toHaveLength(1);
    const lines = plates.flatMap((p) => p.caption?.lines ?? []);
    expect(lines).toEqual(expect.arrayContaining(t.lettering));
  }
});

it.each(bayTankStudies)(
  '$id models only the documented brake gear and supports the shunter on the lower tread',
  (t) => {
    for (const angle of [0, Math.PI]) {
      const parts = placedKessel(t.cab, angle, t.number, t.model);
      expect(
        parts.filter((p) => p.id.startsWith('kessel:brakes:')),
      ).toHaveLength(t.number === '502070' ? 4 : 0);
      expect(parts.some((p) => p.id === 'kessel:bay-platform-rail')).toBe(
        t.number === '502041',
      );
      for (const e of [-1, 1]) {
        const anchor = assemblyAnchor(parts, 'kessel', 'shunter:' + e)!;
        for (const side of [-1, 1]) {
          const stair = parts.find(
            (p) => p.id === 'kessel:bay-steps:' + e + ':' + side,
          )!;
          const treads = stair.shapes.filter((shape) => shape.kind === 'box');
          expect(treads).toHaveLength(2);
          expect(stair.position.x).toBeCloseTo(anchor.x);
          expect(
            (treads[0].from.y + treads[0].size.y / 2) * Math.cos(angle),
          ).toBeCloseTo(anchor.y * side * e);
          expect(treads[0].from.z + treads[0].size.z).toBeCloseTo(anchor.z);
          expect(treads[1].from.z).toBeGreaterThan(anchor.z);
        }
      }
    }
  },
);
