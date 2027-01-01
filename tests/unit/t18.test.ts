import {
  initialT11Motion,
  t11GameMotion,
} from '../../src/rendering/t11-game-motion';
import { t18Variant } from '../../src/rendering/t18-variant';
import { level as comparison } from '../../src/test-levels/levels/t18-vergleich';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { level } from '../../src/test-levels/levels/t18-kurve';
import { vehiclePoses } from '../../src/simulation/track';
import { t18Bogies } from '../../src/rendering/world-view-t18';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { expect, it } from 'vitest';
import { placedT18 } from '../../src/rendering/t18-model';
import { closed } from '../../src/rendering/t18-service';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

it.each(['preussen', 'wuerttemberg', 'elsass'] as const)(
  'keeps the T 18 lamp on its door and all seven axles fixed in either direction (%s)',
  (region) => {
    const build = t18Variant(region).placed;
    for (const angle of [0, Math.PI, 0.36]) {
      const rest = build(angle);
      const open = build(angle, false, 1, {
        ...closed,
        door: 1,
        coal: 1,
        water: 1,
        sand: 1,
      });
      const at = (parts: typeof rest, id: string) =>
        assemblyAnchor(parts, 't18', id)!;
      for (let i = 0; i < 7; i++)
        expect(at(open, 'axle:' + i)).toEqual(at(rest, 'axle:' + i));
      expect(at(open, 'cross:1')).not.toEqual(at(rest, 'cross:1'));
      const lamp = at(open, 'lamp:1:0');
      expect(lamp).not.toEqual(at(rest, 'lamp:1:0'));
      const actual = assemblyAnchor(open, 't18:lamp:1:0', 'lamp')!;
      expect(actual.x).toBeCloseTo(lamp.x);
      expect(actual.y).toBeCloseTo(lamp.y);
      for (const id of [
        'hinge:smokebox',
        'hatch:coal',
        'hatch:water:1',
        'hatch:water:-1',
        'hatch:sand',
      ]) {
        expect(at(open, id)).toBeDefined();
        expect(at(open, id)).toEqual(at(rest, id));
      }
    }
  },
);

it('swings both coal lids towards the cab and clears the rear wall', () => {
  const lids = placedT18(0, false, 0, { ...closed, coal: 1 }).filter((q) =>
    q.id.startsWith('t18:hatch:coal:'),
  );
  expect(lids).toHaveLength(2);
  for (const lid of lids) {
    const points = assemblyFaces([lid]).flatMap((face) => face.points);
    expect(Math.min(...points.map((q) => q.x))).toBeGreaterThan(-6.1);
    expect(Math.max(...points.map((q) => q.x))).toBeLessThan(-5.695);
    expect(Math.max(...points.map((q) => q.z))).toBeGreaterThan(3.7);
  }
});
it('turns the two T 18 bogies in opposite directions in a curve', () => {
  const state = level.build(),
    [pose] = vehiclePoses(state);
  const bogies = t18Bogies(state, state.vehicles[pose.id], pose);
  expect(bogies[-1].yaw * bogies[1].yaw).toBeLessThan(0);
});

it('besetzt die 1123 und nutzt die gleichen T-18-Versorgungsstellen wie die 8404', () => {
  const { vehicles } = comparison.build();
  const v = vehicles['t18-wuerttemberg'],
    base = vehicles['t18-preussen'];
  expect(v.model).toBe('Württembergische T 18');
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

it('öffnet beim Besanden der 1123 nur den Sanddeckel', () => {
  const s = comparison.build(),
    v = s.vehicles['t18-wuerttemberg'];
  s.paused = false;
  s.consists.find((c) => c.vehicleIds.includes(v.id))!.service = {
    kind: 'sand',
    remaining: 15,
  };
  const start = t11GameMotion(initialT11Motion(v), v, s);
  s.time += 2.5;
  expect(t11GameMotion(start, v, s)).toMatchObject({
    sand: 1,
    water: 0,
    coal: 0,
  });
});
