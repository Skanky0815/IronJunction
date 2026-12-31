import { saxA7Styles } from '../../src/shared/saxon-a7';
import { saxA6Styles, saxA6Number } from '../../src/shared/saxon-a6';
import { createGame } from '../../src/simulation/fixed-timetable';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { validateSave } from '../../src/persistence/save';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { expect, it } from 'vitest';
import { railwayIds } from '../../src/shared/railways';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { point, transform } from '../../src/rendering/modular/assembly';
import {
  shortAnchors,
  placedShort,
  shortTrackPose,
  shortPlates,
  isShortWagon,
} from '../../src/rendering/short-wagon';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import {
  wagonClasses,
  cargoSpec,
  wagonSpec,
} from '../../src/simulation/wagon-classes';
import {
  buyVehicle,
  purchasedVehicle,
  offerFor,
} from '../../src/simulation/procurement';
import { nearest } from '../../src/simulation/geometry';
import { wagonCurve } from '../helpers/wagon-levels';

const a6 = wagonClasses.find((c) => c.key === 'omku')!;
const a7 = wagonClasses.find((c) => c.key === 'kr')!;

it.each([a6, a7])(
  'keeps both $pattern frames and the five owners distinct',
  (c) => {
    expect(c.suppliers).toEqual(railwayIds);
    for (const brakeCab of [false, true]) {
      const v = { model: c.model, brakeCab };
      const parts = placedShort(v),
        anchors = shortAnchors(v);
      const xs = assemblyFaces(parts).flatMap((f) => f.points.map((p) => p.x));
      const spec = wagonSpec(c.model, brakeCab);
      expect(spec.length).toBe(brakeCab ? 7.3 : 6.6);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(spec.length);
      expect(anchors['axle:1'].x - anchors['axle:-1'].x).toBeCloseTo(
        brakeCab ? 3.3 : 3,
      );
      expect(parts.some((p) => p.id.includes(':brakes:'))).toBe(brakeCab);
      expect(!!brakeCabMount(parts)).toBe(brakeCab);
      for (const administration of railwayIds)
        expect(shortPlates({ ...v, administration })[0].mark).toBe(
          administration,
        );
    }
  },
);

it('keeps six independent A7 lid pivots fixed and the A6 load separate', () => {
  const v = { model: a7.model, brakeCab: true };
  const lids = (open: number) =>
    placedShort(v, 0, open).filter((p) => p.id.startsWith('short:lid:'));
  const shut = lids(0),
    raised = lids(1);
  expect(shut).toHaveLength(6);
  for (const [i, lid] of shut.entries()) {
    expect(raised[i].position).toEqual(lid.position);
    expect(raised[i].shapes).not.toEqual(lid.shapes);
    expect(lid.position).toEqual(shortAnchors(v)[lid.id.slice(6)]);
  }
  const coal = { model: a6.model, load: 15 };
  expect(placedShort(coal).some((p) => p.id === 'short:cargo:coal')).toBe(true);
  expect(
    placedShort({ ...coal, load: 0 }).some((p) => p.id.includes(':cargo:')),
  ).toBe(false);
  expect(offerFor(a6.model)?.suppliers).toEqual(railwayIds);
  expect(cargoSpec(a6.model, 'Kohle')?.amount).toBe(15);
  expect(offerFor(a7.model)).toBeNull();
  expect(cargoSpec(a7.model, 'Kohle')).toBeNull();
});

it.each([false, true])('displays gravel in the A6 (cab %s)', (brakeCab) => {
  const wagon = { model: a6.model, brakeCab, cargo: 'Schotter' };
  const loadAt = (load: number) =>
    placedShort({ ...wagon, load }).find((part) =>
      part.id.startsWith('short:cargo:'),
    );
  expect(cargoSpec(wagon.model, 'Schotter')?.amount).toBe(15);
  expect(loadAt(0)).toBeUndefined();
  expect(loadAt(7.5)?.id).toBe('short:cargo:gravel');
  expect(loadAt(7.5)?.shapes).not.toEqual(loadAt(15)?.shapes);
  expect(cargoSpec(a7.model, 'Schotter')).toBeNull();
});

it('places both axle pairs, steps and tail signs on the curve in either direction', () => {
  const { s, vehicles } = wagonCurve('wagen-a6-a7');
  const wagons = vehicles.filter(isShortWagon);
  expect(wagons.map((v) => v.facing)).toEqual([1, -1, 1, -1, 1, -1]);
  for (const v of wagons) {
    const pose = shortTrackPose(s, v),
      anchors = shortAnchors(v);
    for (const end of [-1, 1] as const) {
      const axle = transform(
        anchors['axle:' + end],
        point(pose.x, pose.y),
        pose.angle,
      );
      expect(
        nearest(s.network.edges.bogen.geometry, axle).separation,
      ).toBeLessThan(0.05);
      expect(wagonPersonnelAnchor(v, end)).toEqual(anchors['shunter:' + end]);
      expect(vehicleTailAnchors(v, end).disc.y).toBe(-end * 0.875);
    }
  }
});

it.each([a6, a7])(
  'keeps the $pattern floor inside the plated sides and the cab open under a sloping roof',
  (c) => {
    const parts = placedShort({ model: c.model, brakeCab: true });
    const shapes = (id: string) =>
      parts.find((p) => p.id === 'short:' + id)!.shapes;
    expect(shapes('floor')[0]).toMatchObject({
      from: { y: -1.406 },
      size: { y: 2.812 },
    });
    const roof = shapes('brake-shelter-roof')[0];
    expect(roof.kind).toBe('surface');
    if (roof.kind === 'surface') {
      const [a, b, d] = roof.points;
      expect(a.z).toBe(b.z);
      expect(d.z).toBeGreaterThan(b.z);
      const mount = brakeCabMount(parts)!;
      expect(
        parts.find((p) => p.id === 'short:brake-shelter-roof')!.position.y,
      ).toBeLessThan(0);
      expect(mount.control.y).toBeGreaterThan(0.32);
      expect(
        Math.hypot(
          mount.control.x - mount.position.x,
          mount.control.y - mount.position.y,
        ),
      ).toBeLessThan(0.65);
    }
    expect(shapes('brake-shelter-interior')).toHaveLength(0);
    expect(parts.some((p) => p.id === 'short:wind-guards')).toBe(true);
    for (const side of [-1, 1]) {
      const panels = shapes('side:' + side);
      expect(panels[0]).toMatchObject({ from: { z: 1.22 } });
      const triangles = panels.flatMap((p) =>
        p.kind === 'surface' && p.points.length === 3 ? [p.points] : [],
      );
      expect(triangles).toHaveLength(8);
      for (const start of [0, 4]) {
        const faces = triangles.slice(start, start + 4);
        const peaks = faces[0].filter((v) =>
          faces.every((face) =>
            face.some((p) => p.x === v.x && p.y === v.y && p.z === v.z),
          ),
        );
        expect(peaks).toHaveLength(1);
        expect(side * peaks[0].y).toBeCloseTo(1.521);
      }
    }
  },
);

it.each([a6, a7])(
  'keeps $pattern fittings and pivots aligned after turning the wagon',
  (c) => {
    for (const brakeCab of [false, true]) {
      const v = { model: c.model, brakeCab };
      const anchors = shortAnchors(v);
      const yaw = Math.PI * 0.73;
      const turn = (p: ReturnType<typeof point>) => transform(p, point(), yaw);
      const parts = placedShort(v, yaw, 1);
      const at = (id: string) =>
        parts.find((p) => p.id === 'short:' + id)!.position;
      const half = wagonSpec(c.model, brakeCab).length / 2;
      for (const end of [-1, 1]) {
        expect(anchors['couplingTrigger:' + end].x).toBeCloseTo(end * half);
        expect(anchors['coupling:' + end].x).toBeCloseTo(end * (half - 0.2));
        expect(anchors['load:' + end].x - anchors.cargo.x).toBeCloseTo(
          end * (c === a6 ? 2.65 : 2.6475),
        );
        if (c === a6)
          expect(at('end-wall:' + end)).toEqual(
            turn(anchors['trunnion:' + end]),
          );
        for (const side of [-1, 1]) {
          expect(anchors['buffer:' + end + ':' + side]).toEqual(
            point(end * half, side * 0.875, 1.04),
          );
          expect(anchors['wheel:' + end + ':' + side].z).toBe(0);
          const hinge = anchors['hinge:' + side + ':' + end];
          expect(at('door:' + side + ':' + end)).toEqual(turn(hinge));
          expect(hinge.x - anchors['door:' + side].x).toBeCloseTo(end * 0.76);
        }
      }
      const mount = brakeCabMount(parts);
      if (!brakeCab) expect(mount).toBeNull();
      else {
        const grip = parts
          .find((p) => p.id === 'short:brake-shelter-fittings')!
          .shapes.at(-1)!;
        expect(grip.kind).toBe('tube');
        if (grip.kind !== 'tube') continue;
        const center = transform(
          point(grip.from.x, grip.from.y, (grip.from.z + grip.to.z) / 2),
          at('brake-shelter-fittings'),
          yaw,
        );
        for (const axis of ['x', 'y', 'z'] as const)
          expect(mount!.control[axis]).toBeCloseTo(center[axis]);
      }
    }
  },
);

it.each([false, true])(
  'animates the A6 front flap independently of both doors (cab %s)',
  (brakeCab) => {
    const v = { model: a6.model, brakeCab };
    const frame = (doors: number, front: number, load = 0) =>
      placedShort({ ...v, load }, 0, doors, front).filter(
        (p) =>
          p.id.startsWith('short:door:') || p.id.startsWith('short:end-wall:'),
      );
    const closed = frame(0, 0);
    const flap = frame(0, 1);
    const doors = frame(1, 0);
    for (const [i, p] of closed.entries()) {
      if (p.id === 'short:end-wall:-1') {
        expect(flap[i].position).toEqual(p.position);
        expect(flap[i].shapes).not.toEqual(p.shapes);
      } else expect(flap[i]).toEqual(p);
      if (p.id.startsWith('short:door:1:'))
        expect(doors[i].angle).not.toBe(p.angle);
      else expect(doors[i]).toEqual(p);
    }
    expect(frame(1, 1, 15)).toEqual(closed);
  },
);

it.each(saxA6Styles)(
  'uses the A6 chassis, crew and sound for $number',
  ({ model, cab, number }) => {
    const s = createGame();
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, model, 'sachsen');
      const v = purchasedVehicle(s.purchases.at(-1)!);
      const serial = String(Number(number) + i * (cab ? 2 : 1));
      expect(v.number).toBe('Omk(u) ' + serial);
      expect(v.brakeCab).toBe(cab);
      expect(v.length).toBe(cab ? 7.3 : 6.6);
      expect(isShortWagon(v)).toBe(true);
      expect(shortPlates(v)[0].caption?.lines).toEqual([serial, 'Omk(u)']);
      expect(axlesOf(v)).toEqual(cab ? [-1.65, 1.65] : [-1.5, 1.5]);
      expect(brakeEquipment(v).handWeight).toBe(cab ? 8 : 0);
      expect(!!vehicleBrakemanParts(v, 1).length).toBe(cab);
      for (const end of [-1, 1] as const)
        expect(shunterAnchor(v, end)).toEqual(
          shortAnchors(v)['shunter:' + end],
        );
    }
    expect(validateSave(s)).toEqual(s);
  },
);
it('keeps the Saxon A6 series distinct across the higher starting number', () => {
  const numbers = saxA6Styles.flatMap(({ model }) =>
    Array.from({ length: 400 }, (_, i) => saxA6Number(model, i + 1)),
  );
  expect(new Set(numbers).size).toBe(numbers.length);
});
it.each(saxA7Styles)(
  'uses the A7 chassis, crew and sound for $number',
  ({ model, cab, number }) => {
    const s = createGame();
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, model, 'sachsen');
      const v = purchasedVehicle(s.purchases.at(-1)!);
      const serial = String(Number(number) + i * 2);
      expect(v.number).toBe('Km ' + serial);
      expect(v.brakeCab).toBe(cab);
      expect(v.length).toBe(cab ? 7.3 : 6.6);
      expect(
        Object.keys(shortAnchors(v)).filter((k) => k.startsWith('lid:')),
      ).toHaveLength(6);
      expect(cargoSpec(model, 'Gebrannter Kalk')).toBeTruthy();
      expect(isShortWagon(v)).toBe(true);
      expect(shortPlates(v)[0].caption?.lines).toEqual(
        cab ? [serial, 'Km'] : ['Sachsen', serial, 'Km'],
      );
      expect(axlesOf(v)).toEqual(cab ? [-1.65, 1.65] : [-1.5, 1.5]);
      expect(brakeEquipment(v).handWeight).toBe(cab ? 10 : 0);
      expect(!!vehicleBrakemanParts(v, 1).length).toBe(cab);
      for (const end of [-1, 1] as const)
        expect(shunterAnchor(v, end)).toEqual(
          shortAnchors(v)['shunter:' + end],
        );
    }
    expect(validateSave(s)).toEqual(s);
  },
);
