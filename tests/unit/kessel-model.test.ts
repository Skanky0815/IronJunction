import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { expect, it } from 'vitest';
import { wagonCurve } from '../helpers/wagon-levels';
import { nearest } from '../../src/simulation/geometry';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import {
  kesselTrackPose,
  kesselAnchors,
  KESSEL_MODEL,
  placedKessel,
} from '../../src/rendering/kessel-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { point, transform } from '../../src/rendering/modular/assembly';
import { wagonSpec } from '../../src/simulation/wagon-classes';
import {
  kesselPlates,
  kesselFinish,
  sampleNumber,
} from '../../src/rendering/kessel-plate';
import { offerFor } from '../../src/simulation/procurement';

it.each([false, true])(
  'keeps buffers, dome and brake gear to scale (cab %s)',
  (cab) => {
    const parts = placedKessel(cab);
    const ids = parts.map((p) => p.id);
    expect(ids.filter((id) => id === 'kessel:dome')).toHaveLength(1);
    expect(ids.filter((id) => id === 'kessel:outlet')).toHaveLength(1);
    expect(ids.some((id) => id.includes(':brakes:'))).toBe(cab);
    expect(!!brakeCabMount(parts)).toBe(cab);
    const xs = assemblyFaces(parts).flatMap((f) => f.points.map((p) => p.x));
    const spec = wagonSpec(KESSEL_MODEL, cab);
    expect(spec.length).toBe(cab ? 9.9 : 9.2);
    expect(spec.weight).toBe(cab ? 10.9 : 10.1);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(spec.length);
    expect(kesselPlates(cab).map((p) => p.mark)).toEqual([null, null]);
    expect(offerFor(KESSEL_MODEL)).toBeNull();
  },
);

it('aligns the wheels, steps and end signals in both directions on the curve', () => {
  const { s, vehicles } = wagonCurve('e2e-wagen-kessel');
  const tanks = vehicles.filter((v) => v.model === KESSEL_MODEL);
  expect(tanks.map((v) => v.facing)).toEqual([1, -1]);
  for (const v of tanks) {
    const anchors = kesselAnchors(v.brakeCab);
    const pose = kesselTrackPose(s, v);
    const hit = vehicleEntry(v)!.contains!;
    expect(hit(v, pose, pose, 0)).toBe(true);
    expect(
      hit(
        v,
        pose,
        transform(point(0, 5), point(pose.x, pose.y), pose.angle),
        0,
      ),
    ).toBe(false);
    for (const end of [-1, 1] as const) {
      const tail = vehicleTailAnchors(v, end);
      expect(tail.evidence).toBe('model');
      expect(tail.disc.y).toBe(-end * 0.875);
      expect(tail.disc.x).toBeCloseTo(end * (v.length / 2 - 0.12));
      expect(tail.upper).toEqual(
        [-1, 1].map((side) => anchors[`tail:${end}:${side}`]),
      );
      expect(wagonPersonnelAnchor(v, end)).toEqual(anchors['shunter:' + end]);
      const axle = transform(
        anchors['axle:' + end],
        point(pose.x, pose.y),
        pose.angle,
      );
      expect(
        nearest(s.network.edges.bogen.geometry, axle).separation,
      ).toBeLessThan(0.05);
    }
  }
});

it('labels both assumed lengths and the estimated cab weight in the catalogue', () => {
  const entry = wagonEntries().find((e) => e.id === 'kessel')!;
  expect(entry.variants?.map((v) => v.brakeCab)).toEqual([false, true]);
  const [plain, cab] = entry.variants!.map((v) => Object.fromEntries(v.facts));
  expect(plain['Länge über Puffer']).toBe('9,2 m (Annahme)');
  expect(cab['Länge über Puffer']).toBe('9,9 m (Annahme)');
  expect(cab.Eigengewicht).toBe('10,9 t (Annahme)');
  expect(plain.Privatwagenzeichen).toBe('P');
});

it('keeps six distinct finishes tied to the wagon number across both frames', () => {
  const numbers = Array.from({ length: 6 }, (_, i) => sampleNumber(i));
  const colors = numbers.map((n) => kesselFinish(false, n).color);
  expect(new Set(colors).size).toBe(6);
  expect(numbers.map((n) => kesselFinish(true, n).color)).toEqual(colors);
});
