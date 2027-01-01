import { expect, it } from 'vitest';
import {
  topfTypes,
  pfalzTopfTypes,
  bareTopfTypes,
  topfSpec,
} from '../../src/shared/topf';
import {
  placedTopf,
  topfAnchors,
  topfPlates,
} from '../../src/rendering/topf-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { topfVehicle } from '../../src/test-levels/topf-vehicle';
import { levels } from '../../src/test-levels/levels/topf';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { topfScene } from '../../src/review/asset-lab-topf';

it.each(topfTypes)(
  '$id keeps its running gear, fittings and closed jars in both orientations',
  (t) => {
    const v = topfVehicle(t);
    expect(vehicleKind(v)).toBe('topf');
    if (t.labOnly) expect(wagonClass(v.model)).toBeNull();
    else expect(wagonClass(v.model)?.capacity).toBe(v.capacity);
    if (t.labOnly) expect(v.capacity).toBe(0);
    else expect(v.capacity).toBeGreaterThan(0);
    expect(axlesOf(v)).toEqual([-t.axleBase / 2, t.axleBase / 2]);
    for (const facing of [-1, 1]) {
      const parts = placedTopf(t, facing === 1 ? 0 : Math.PI);
      expect(parts.filter((p) => p.id.startsWith('topf:jar:'))).toHaveLength(
        t.jars,
      );
      expect(parts.some((p) => p.id === 'topf:hand-brake')).toBe(t.braked);
      expect(parts.some((p) => p.id === 'topf:brake-cab')).toBe(
        t.stand === 'cab',
      );
      for (const end of [-1, 1]) {
        const x = (facing * end * t.length) / 2;
        expect(
          assemblyAnchor(parts, 'topf', 'couplingTrigger:' + end)!.x,
        ).toBeCloseTo(x);
        for (const side of [-1, 1]) {
          const b = assemblyAnchor(parts, 'topf', `buffer:${end}:${side}`)!;
          expect(b.x).toBeCloseTo(x);
          expect(b.y).toBeCloseTo(facing * side * 0.875);
          expect(b.z).toBeCloseTo(1.04);
        }
      }
    }
  },
);

it('keeps the Heufeld conversion separate and reverses the wagons for the opposite view', () => {
  const trains = levels().map((l) =>
    Object.values(l.build().vehicles).filter((v) => v.kind === 'wagon'),
  );
  for (const train of trains.slice(0, 4))
    expect(train.filter((v) => v.number === '502064')).toHaveLength(1);
  for (const index of [0, 2, 4, 6])
    expect(trains[index].map((v) => -v.facing)).toEqual(
      trains[index + 1].map((v) => v.facing),
    );
  expect(
    new Set(
      trains
        .slice(0, 6)
        .flat()
        .map((v) => v.model),
    ),
  ).toEqual(new Set(topfTypes.filter((t) => !t.labOnly).map((t) => t.model)));
  expect(trains[4].map((v) => v.number)).toEqual(['Lu 502 000', 'Lu 502 254']);
});

it.each(['doorLeft', 'doorRight'] as const)(
  'shows a worker only during %s without changing the wagon',
  (value) => {
    const t = topfTypes[1];
    const at = (elapsed: number) =>
      topfScene(t, 0, { value, elapsed, swingDirection: 'auto' });
    const rest = at(0);
    const work = at(4);
    expect(work.slice(0, rest.length)).toEqual(rest);
    expect(work[rest.length].position.y).toBe(
      topfAnchors(t)['work:' + (value === 'doorLeft' ? -1 : 1)].y,
    );
    expect(at(4).map((p) => p.position)).toEqual(work.map((p) => p.position));
    expect(at(8)).toEqual(rest);
  },
);

it.each(topfTypes)(
  '$id keeps the number on the left when viewed from either side',
  (t) => {
    const [identity, details] = topfPlates(t);
    expect(identity.caption?.lines).toEqual([t.code, topfVehicle(t).number]);
    expect(identity.x).toBeLessThan(identity.reverseX!);
    if (t.sheet === '408' || t.labOnly) {
      expect(identity.x).toBeLessThan(details.x);
      expect(identity.reverseX!).toBeGreaterThan(details.reverseX!);
      expect(details.caption?.lines.join(' ')).toBe(t.owner);
    } else expect(details).toBeUndefined();
  },
);

it('fits the two Palatine rack sizes to the frame and isolates the model-based livery', () => {
  expect(
    pfalzTopfTypes.map((t) => [t.length, t.axleBase, t.jars, t.labOnly]),
  ).toEqual([
    [9, 4, 10, false],
    [9.47, 4.5, 12, false],
    [9.47, 4.5, 12, true],
  ]);
  for (const t of pfalzTopfTypes) {
    const parts = placedTopf(t);
    const bars = parts.filter((p) => p.id.startsWith('topf:crossbar:'));
    expect(bars).toHaveLength(t.jars / 2 + 1);
    const jars = parts.filter((p) => p.id.startsWith('topf:jar:'));
    jars.forEach((jar, i) => {
      const row = Math.floor(i / 2);
      expect(jar.position.x - bars[row].position.x).toBeGreaterThan(
        0.535 + 0.042,
      );
      expect(bars[row + 1].position.x - jar.position.x).toBeGreaterThan(
        0.535 + 0.042,
      );
    });
  }
});

it.each(bareTopfTypes)(
  '$id shows a bare rack without changing the running gear',
  (t) => {
    const full = topfTypes.find((base) => base.id + '-leer' === t.id)!;
    expect(topfSpec(topfVehicle(t).model)).toBe(t);
    expect(topfAnchors(t)).toEqual(topfAnchors(full));
    const bare = placedTopf(t, Math.PI);
    expect(bare.some((p) => p.id.startsWith('topf:jar:'))).toBe(false);
    expect(bare.some((p) => p.id === 'topf:bare-floor')).toBe(true);
    expect(
      topfScene(full, Math.PI, {
        value: 'empty',
        elapsed: null,
        swingDirection: 'auto',
      }).map((p) => p.id),
    ).toEqual(bare.map((p) => p.id));
  },
);

it.each(topfTypes.filter((t) => t.stand === 'cab'))(
  '$id joins cab and roof at the loading deck',
  (t) => {
    const parts = placedTopf(t);
    const cab = parts.find((p) => p.id === 'topf:brake-cab')!;
    const roof = parts.find((p) => p.id === 'topf:brake-cab-roof')!;
    const walls = cab.shapes.filter((s) => s.kind === 'box');
    const edge = roof.shapes.find((s) => s.kind === 'box')!;
    expect(
      Math.max(...walls.map((s) => s.from.z + s.size.z)) + cab.position.z,
    ).toBeCloseTo(edge.from.z + roof.position.z);
    const end = parts.filter((p) => p.id.startsWith('topf:crossbar:')).at(-1)!;
    expect(
      Math.min(...walls.map((s) => s.from.x)) + cab.position.x,
    ).toBeCloseTo(end.position.x + 0.042);
  },
);

it.each([...topfTypes, ...bareTopfTypes].filter((t) => t.stand !== 'none'))(
  '$id supports the platform on the frame and joins the floor',
  (t) => {
    const parts = placedTopf(t);
    const frame = parts.find((p) => p.id === 'topf:frame')!;
    const floor = parts.find((p) => p.id === 'topf:bare-floor') ?? frame;
    const platform = parts.find((p) => p.id === 'topf:brake-platform')!;
    const beam = frame.shapes.find(
      (s) => s.kind === 'box' && s.size.y === 0.13,
    );
    const deck = floor.shapes[0],
      base = platform.shapes[0];
    if (beam?.kind !== 'box' || deck.kind !== 'box' || base.kind !== 'box')
      throw new Error(t.id);
    expect(base.from.z + platform.position.z).toBeCloseTo(
      beam.from.z + beam.size.z + frame.position.z,
      6,
    );
    expect(base.from.x + platform.position.x).toBeCloseTo(
      deck.from.x + deck.size.x + floor.position.x,
      6,
    );
    const cab = parts.find((p) => p.id === 'topf:brake-cab');
    if (!cab) return;
    const walls = cab.shapes.filter((s) => s.kind === 'box');
    expect(
      Math.min(...walls.map((s) => s.from.z)) + cab.position.z,
    ).toBeCloseTo(base.from.z + base.size.z + platform.position.z, 6);
  },
);
