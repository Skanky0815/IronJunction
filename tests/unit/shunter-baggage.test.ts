import { expect, it } from 'vitest';
import { coachState } from '../../src/test-levels/levels/e2e-rangierer-abteilwagen';
import {
  mountAlong,
  shunterWagon,
} from '../../src/simulation/shunter-uncoupling';
import { modeledWagon } from '../../src/rendering/vehicle-catalog';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { mountedShunter } from '../../src/rendering/personnel-mounts';
import { point, transform } from '../../src/rendering/modular/assembly';

it.each(['post4u', 'pw4u', 'pw4', 'pw3', 'pw', 'pwg', 'pwpost', 'post'])(
  'matches the actual access steps at both ends of %s',
  (key) => {
    const s = coachState(key),
      v = s.vehicles[key],
      c = s.consists[0];
    const parts = modeledWagon(v)!.parts;
    for (const end of [-1, 1] as const) {
      v.facing = end;
      const stand = wagonPersonnelAnchor(v, end)!;
      const style = rideStyle(v, end);
      if (end === 1 && ['pw', 'pwg', 'pwpost', 'post'].includes(key)) {
        expect(style).toBe('front');
        continue;
      }
      expect(style).toMatch(/^pw/);
      const mount = shunterWagon(s, c)!;
      expect(mount.end).toBe(end);
      expect(mountAlong(s, c.vehicleIds, mount)).toBeCloseTo(
        v.length / 2 - stand.x * v.facing,
      );
      const boots = mountedShunter(stand, end, style).filter((p) =>
        p.id.includes(':boot:'),
      );
      expect(boots).toHaveLength(2);
      for (const boot of boots) {
        const sole = boot.shapes.find((b) => b.kind === 'box')!;
        const foot = transform(
          point(
            sole.from.x + sole.size.x / 2,
            sole.from.y + sole.size.y / 2,
            sole.from.z,
          ),
          boot.position,
          boot.angle,
        );
        expect(
          parts.some((p) =>
            p.shapes.some((b) => {
              if (b.kind !== 'box') return false;
              const base = transform(b.from, p.position, p.angle);
              return (
                Math.abs(base.z + b.size.z - foot.z) < 1e-6 &&
                Math.abs(foot.x - base.x - b.size.x / 2) < b.size.x / 2 &&
                Math.abs(foot.y - base.y - b.size.y / 2) < b.size.y / 2
              );
            }),
          ),
        ).toBe(true);
      }
    }
  },
);
