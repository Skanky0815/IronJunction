import { placedAltona } from '../../src/rendering/ptl-prussian';
import { level as comparison } from '../../src/test-levels/levels/ptl-vergleich';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { levels } from '../../src/test-levels/levels/e2e-ptl';
import { shunterSpot } from '../../src/rendering/shunter-spot';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { workshopTiming } from '../../src/rendering/workshop-animation';
import { expect, it } from 'vitest';
import { placedPtl } from '../../src/rendering/ptl-model';
import { closed } from '../../src/rendering/ptl-service';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { BAVARIAN_LOCO_PAINT } from '../../src/rendering/bavarian-loco-paint';
import { s36Paint } from '../../src/rendering/s36-paint';
import { ptlAnchors } from '../../src/rendering/ptl-gear';

it.each([placedPtl, placedAltona])(
  'keeps Glaskasten pivots stationary and lifts all four lids',
  (build) => {
    for (const yaw of [0, Math.PI, 0.65]) {
      const rest = build(yaw);
      const open = build(yaw, 1, 'model', {
        ...closed,
        coal: 1,
        water: 1,
        sand: 1,
        door: 1,
      });
      const hinge = assemblyAnchor(open, 'ptl', 'hinge:smokebox')!;
      const actual = assemblyAnchor(open, 'ptl:smokebox-door', 'hinge')!;
      expect(actual.x).toBeCloseTo(hinge.x);
      expect(actual.y).toBeCloseTo(hinge.y);
      for (const id of [
        'hatch:water:-1',
        'hatch:water:1',
        'hatch:coal',
        'hatch:sand',
      ]) {
        const pivot = assemblyAnchor(rest, 'ptl', id)!;
        const lid = open.find((q) => q.id === 'ptl:' + id)!;
        expect(lid.position).toEqual(pivot);
        const heights = assemblyFaces([lid]).flatMap((q) =>
          q.points.map((v) => v.z),
        );
        expect(Math.max(...heights)).toBeGreaterThan(pivot.z + 0.25);
      }
    }
  },
);
it('keeps the PtL coupling and connecting rods at constant length', () => {
  for (let i = 0; i <= 64; i++) {
    const a = ptlAnchors((i * Math.PI) / 32);
    for (const side of [-1, 1]) {
      const pin = a['pin:blind:' + side],
        cross = a['cross:' + side];
      expect(Math.hypot(pin.x - cross.x, pin.z - cross.z)).toBeCloseTo(1.76);
      expect(a['pin:1:' + side].x - a['pin:0:' + side].x).toBeCloseTo(3.2);
    }
  }
});
it('uses S 3/6 green and an all-black coal hopper', () => {
  const parts = placedPtl();
  expect(parts.find((p) => p.id === 'ptl:side:1')!.shapes[0].color).toBe(
    s36Paint('green').body,
  );
  for (const id of ['ptl:bunker', 'ptl:hatch:coal']) {
    expect(
      parts
        .find((q) => q.id === id)!
        .shapes.every((q) => q.color === BAVARIAN_LOCO_PAINT.black),
    ).toBe(true);
  }
});

it('stands inside the PtL railings on both decks, above the access steps', () => {
  const anchors = ptlAnchors(0);
  for (const end of [1, -1] as const) {
    const s = levels()[end === 1 ? 0 : 1].build();
    const train = s.consists[0];
    const v = s.vehicles[train.vehicleIds[0]];
    expect(shunterSpot(s, train)).toMatchObject({
      kind: 'mounted',
      vehicleId: v.id,
      end,
    });
    expect(rideStyle(v, end)).toBe('free');
    expect(anchors['shunter:' + end]).toEqual({
      x: end * 2.36,
      y: end * 0.78,
      z: 1.264,
    });
    expect(anchors['step:' + end + ':1'].z).toBeLessThan(
      anchors['shunter:' + end].z,
    );
  }
});
it('keeps the PtL door open and repeats the shovel stroke until closing', () => {
  const s = levels()[2].build();
  const c = s.consists[0];
  const timing = workshopTiming(s, c.vehicleIds[0])!;
  const frame = (dt: number) =>
    placedPtl(0, 0, 'model', {
      ...closed,
      cleaning: timing.elapsed + dt,
      remaining: timing.remaining - dt,
    });
  const pose = (dt: number, id: string) => frame(dt).find((q) => q.id === id)!;
  expect(pose(0, 'chamber').shapes.length).toBeGreaterThan(3);
  expect(pose(0, 'ash').angle).toBeCloseTo(pose(5, 'ash').angle);
  expect(pose(0, 'ash').angle).not.toBeCloseTo(pose(1, 'ash').angle);
  expect(pose(0, 'ptl:smokebox-door').angle).toBeCloseTo(
    pose(50, 'ptl:smokebox-door').angle,
  );
  expect(pose(timing.remaining, 'ptl:smokebox-door').angle).toBeCloseTo(0);
});

it('besetzt die T 2 und nutzt die Versorgungsstellen des Glaskastens', () => {
  const { vehicles } = comparison.build();
  const v = vehicles['ptl-preussen'],
    base = vehicles['ptl-bayern'];
  expect(v.model).toBe('Preußische T 2 (Glaskasten)');
  for (const end of [1, -1] as const) {
    const ids = locomotivePersonnel(v, true, end).map((p) => p.id);
    for (const role of ['driver', 'fireman'])
      expect(ids.some((id) => id.startsWith('personnel:' + role))).toBe(true);
    expect(shunterAnchor(v, end)).toEqual(shunterAnchor(base, end));
    expect(shunterAnchor(v, end)).toBeTruthy();
  }
  const pose = { x: 2, y: 4, angle: 0.47 };
  for (const anchors of [
    waterFillingAnchors,
    sandFillingAnchors,
    coalFillingAnchors,
  ]) {
    expect(anchors(v.model, pose).length).toBeGreaterThan(0);
    expect(anchors(v.model, pose)).toEqual(anchors(base.model, pose));
  }
});
