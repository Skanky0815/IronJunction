import { expect, it } from 'vitest';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { modeledWagon } from '../../src/rendering/vehicle-catalog';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { mountedShunter } from '../../src/rendering/personnel-mounts';
import { point, transform } from '../../src/rendering/modular/assembly';

it.each(['ab3', 'b3', 'bc3', 'c3', 'd3', 'cc', 'abc4', 'ab4'])(
  'places both boots on the brake cab stairs of %s',
  (key) => {
    const v = wagonVehicle(
      wagonClasses.find((c) => c.key === key)!,
      { id: key, number: '1', owner: 'K.P.E.V.' },
    );
    const ladder = modeledWagon(v)!.parts.find((p) =>
      p.id.endsWith(':brake-cab-ladder:1'),
    )!;
    const step = ladder.shapes.find((s) => s.kind === 'box')!;
    const base = transform(step.from, ladder.position, ladder.angle);
    const stand = wagonPersonnelAnchor(v, 1)!;
    expect(rideStyle(v, -1)).toBe('front');
    expect(rideStyle(v, 1)).toBe('coach-ladder');
    for (const facing of [-1, 1] as const) {
      const rider = mountedShunter(stand, facing, rideStyle(v, 1));
      const boots = rider.filter((p) => p.id.includes(':boot:'));
      expect(boots).toHaveLength(2);
      for (const boot of boots) {
        const sole = boot.shapes.find((s) => s.kind === 'box')!;
        const center = transform(
          point(
            sole.from.x + sole.size.x / 2,
            sole.from.y + sole.size.y / 2,
            sole.from.z,
          ),
          boot.position,
          boot.angle,
        );
        expect(center.z).toBeCloseTo(base.z + step.size.z);
        expect(Math.abs(center.x - base.x - step.size.x / 2)).toBeLessThan(
          step.size.x / 2,
        );
        expect(Math.abs(center.y - base.y - step.size.y / 2)).toBeLessThan(
          step.size.y / 2,
        );
      }
      expect(
        Math.cos(rider.find((p) => p.id.endsWith(':head'))!.angle),
      ).toBeCloseTo(facing);
    }
  },
);

it.each(['ab4u', 'b4u', 'bc4u', 'c4u'])(
  'uses the door stairs at both ends of %s',
  (key) => {
    const v = wagonVehicle(
      wagonClasses.find((c) => c.key === key)!,
      { id: key, number: '1', owner: 'K.P.E.V.' },
    );
    const frame = modeledWagon(v)!.parts.find((p) => p.id === 'express:frame')!;
    for (const end of [-1, 1] as const) {
      const stand = wagonPersonnelAnchor(v, end)!;
      expect(rideStyle(v, end)).toBe('door-ladder');
      expect(stand.x * end).toBeGreaterThan(0);
      expect(
        frame.shapes.some(
          (s) =>
            s.kind === 'box' &&
            Math.abs(s.from.z + s.size.z - stand.z) < 1e-6 &&
            Math.abs(stand.x - s.from.x - s.size.x / 2) < s.size.x / 2 &&
            Math.abs(stand.y - s.from.y - s.size.y / 2) < s.size.y / 2,
        ),
      ).toBe(true);
    }
  },
);
