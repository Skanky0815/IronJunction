import { prussianKeys } from '../../src/shared/prussian-three-axle';
import { expect, it } from 'vitest';
import { coachState } from '../../src/test-levels/levels/rangierer-abteilwagen';
import { DisplayPool } from '../../src/rendering/display-pool';
import { gpuModelOf, gpuScope } from '../../src/rendering/gpu/gpu-routing';
import type { Mesh } from '../../src/rendering/scene';
import { ModelLayer } from '../../src/rendering/model-layer';
import { drawShunters } from '../../src/rendering/world-view-shunters';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { modeledWagon } from '../../src/rendering/vehicle-catalog';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { mountedShunter } from '../../src/rendering/personnel-mounts';
import { point, transform } from '../../src/rendering/modular/assembly';

it('faces the stair on the first frame and after turning the wagon', () => {
  const s = coachState('c3');
  const pool = new DisplayPool();
  for (const angle of [0, Math.PI / 3]) {
    const poses = new Map([['c3', { x: 0, y: 0, angle }]]);
    gpuScope(() => drawShunters({ s }, pool, poses));
    const layer = pool.layer.children[0].children[0];
    if (!(layer instanceof ModelLayer)) throw Error('Rangierermodell fehlt');
    const mesh = gpuModelOf(layer)!.root.children[0] as Mesh;
    const place = mesh.shader!.resources.place as {
      uniforms: { uPlace: Float32Array };
    };
    expect(place.uniforms.uPlace[2]).toBeCloseTo(angle - Math.PI / 2);
  }
  pool.layer.destroy({ children: true });
});

it.each([
  'ab3',
  'b3',
  'bc3',
  'c3',
  'd3',
  'cc',
  'abc4',
  'ab4',
  'bcc05',
  'bcc07',
  'cc04',
  'cc06',
  'cc12',
  'cc12a',
  'bb18',
  'cc18',
  'sax3322',
  'saxOne',
  'saxAB97',
  'saxBC97',
  'saxBC',
  'saxAB',
  'saxC13',
])('places one boot on each of the first two brake cab steps of %s', (key) => {
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    { id: key, number: '1', owner: 'K.P.E.V.' },
  );
  const ladder = modeledWagon(v)!.parts.find((p) =>
    p.id.endsWith(':brake-cab-ladder:1'),
  )!;
  const steps = ladder.shapes.filter((s) => s.kind === 'box');
  const stand = wagonPersonnelAnchor(v, 1)!;
  expect(rideStyle(v, -1)).toBe('front');
  expect(rideStyle(v, 1)).toBe('coach-ladder');
  for (const facing of [-1, 1] as const) {
    const rider = mountedShunter(stand, facing, rideStyle(v, 1));
    const boots = rider.filter((p) => p.id.includes(':boot:'));
    expect(boots).toHaveLength(2);
    for (const boot of boots) {
      const step = steps[boot.id.endsWith(':-1') ? 1 : 0];
      const base = transform(step.from, ladder.position, ladder.angle);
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
      expect(Math.abs(center.y - base.y - step.size.y / 2)).toBeLessThan(0.02);
    }
    expect(
      Math.cos(rider.find((p) => p.id.endsWith(':head'))!.angle),
    ).toBeCloseTo(facing);
  }
});

it.each([
  'ab4u',
  'ab6u',
  'wl6u',
  'b4u',
  'bc4u',
  'c4u',
  'sax09',
  'sax10',
  'sax503',
  'sax122',
  'sax250',
  'sax1808',
  'sax64',
  'sax1047',
  'sax24',
  'sax959',
  'sax961',
  ...prussianKeys,
  'bay1270',
])('uses the door stairs at both ends of %s', (key) => {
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
});
