import { t13Keys, isT13 } from '../../src/shared/t13-layout';
import {
  placedT11MovingParts,
  isT11MovingPart,
} from '../../src/rendering/t11-moving-parts';
import { expect, it } from 'vitest';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { T11 } from '../../src/rendering/t11-spec';
import { previewCity } from '../../src/review/city-comparison';
import { offers } from '../../src/simulation/procurement';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { plateText } from '../../src/rendering/loco-plates';
it.each([
  't4m',
  't20',
  't16',
  't16el',
  't15',
  't141',
  't14',
  't14el',
  't9el',
  't12el',
  't10',
  't8',
  't7',
  't6',
  't52',
  't51',
  't51o',
  't91',
  't92',
  't93',
  't12',
  't9w',
  ...t13Keys,
] as const)('%s nutzt im Kauf, Fuhrpark und Betrieb dasselbe Modell', (key) => {
  const v = previewCity(key);
  expect(locomotiveClass(v.model)?.number).toBe(v.number);
  expect(offers().find((o) => o.model === v.model)?.suppliers).toContain(
    key === 't4m'
      ? 'mecklenburg'
      : key === 't51o' || key === 't13o' || key === 't131'
        ? 'oldenburg'
        : key.endsWith('el')
          ? 'elsass'
          : key === 't9w'
            ? 'wuerttemberg'
            : 'preussen',
  );
  expect(
    fleetEntries.flatMap((e) => e.variants).find((e) => e.model === v.model)
      ?.purchasable,
  ).toBe(true);
  expect(plateText('front', v.number.replace(/\d+$/, '7890'))).toContain(
    '7890',
  );
  const pose = { x: 0, y: 0, angle: 0 };
  for (const end of [-1, 1] as const) {
    const ids = locomotivePersonnel(v, true, end).map((p) => p.id);
    for (const role of ['driver', 'fireman'])
      expect(ids.some((id) => id.startsWith('personnel:' + role))).toBe(true);
    const parts = placedT11Parts(
      end === 1 ? 0 : Math.PI,
      false,
      undefined,
      key,
    );
    const anchor = (id: string) =>
      assemblyAnchor(parts, isT13(key) ? 't13' : 't11', id)!;
    expect(shunterAnchor(v, end)?.x).toBeCloseTo(end * anchor('crew:' + end).x);
    expect(anchor('buffer:1:1').x).toBeCloseTo((end * v.length) / 2);
    pose.angle = end === 1 ? 0 : Math.PI;
    for (const [id, p] of [
      ['water:left', waterFillingAnchors(v.model, pose)[0]],
      ['water:right', waterFillingAnchors(v.model, pose)[1]],
      ...coalFillingAnchors(v.model, pose).map(
        (a, i) =>
          [
            key === 't8' ? 'coal:fill:' + (i === 0 ? -1 : 1) : 'coal:fill',
            a,
          ] as const,
      ),
      ['sand:fill', sandFillingAnchors(v.model, pose)[0]],
    ] as const) {
      for (const c of ['x', 'y', 'z'] as const)
        expect(p.position[c]).toBeCloseTo(anchor(id)[c], 8);
    }
  }
});

it('gruppiert beide T 5.1 im Fuhrpark', () => {
  const group = fleetEntries.find((g) =>
    g.variants.some((v) => v.model === 'Oldenburgische T 5.1'),
  );
  expect(group?.variants.map((v) => v.label)).toEqual(['Preußen', 'Oldenburg']);
});

it('gruppiert die württembergische T 9 mit der T 9.3 im Fuhrpark', () => {
  const group = fleetEntries.find((g) =>
    g.variants.some((v) => v.model === 'Württembergische T 9'),
  );
  expect(group?.variants.map((v) => v.label)).toEqual([
    'Preußen',
    'Elsaß-Lothringen',
    'Württemberg',
  ]);
});

it.each([
  ['t12', T11.gearSteel],
  ['t12el', 0x958974],
] as const)(
  'verwendet den Gestängestahl der jeweiligen T 12 auf beiden Seiten (%s)',
  (key, steel) => {
    const parts = placedT11Parts(0, false, undefined, key);
    const colors = (id: string) =>
      new Set(
        parts
          .find((part) => part.id === id)!
          .shapes.map((shape) => shape.color),
      );
    for (const side of [-1, 1]) {
      for (const kind of ['coupling-rod', 'connecting-rod', 'heusinger-gear']) {
        expect(colors(`t11:${kind}:${side}`)).toEqual(new Set([steel]));
      }
      expect(colors(`t11:crosshead-guide:${side}`)).toContain(steel);
    }
  },
);

it.each([
  't20',
  't16',
  't16el',
  't15',
  't141',
  't14',
  't14el',
  't9el',
  't12',
  't12el',
  't10',
  't8',
  't7',
  't6',
  't52',
  't51',
  't51o',
  't92',
  ...t13Keys,
] as const)(
  'führt das Gestänge und die offenen Luken von %s im Spiel wie im Gesamtmodell',
  (key) => {
    const motion = { rotation: 1.04, coal: 0.6, sand: 1, water: 0.8 };
    const parts = placedT11Parts(0, false, motion, key).filter(isT11MovingPart);
    const moving = placedT11MovingParts(0, motion, false, key);
    expect(moving.length).toBeGreaterThan(10);
    const byId = new Map(parts.map((p) => [p.id, p]));
    for (const part of moving) expect(part).toEqual(byId.get(part.id));
    expect(moving.length).toBe(parts.length);
  },
);

it.each([-0.04, 0.04])(
  'dreht bei der T 15 nur die hinteren beiden Achsen um das Rahmengelenk (%s)',
  (joint) => {
    const parts = placedT11MovingParts(
      0,
      { rotation: 0.5, joint, water: 0, coal: 0, sand: 0 },
      false,
      't15',
    );
    const rims = parts.filter((q) => q.id.endsWith(':1:rim'));
    expect(rims).toHaveLength(5);
    const pivot = assemblyAnchor(
      placedT11Parts(0, false, undefined, 't15'),
      't11',
      'bogie:rear',
    )!;
    for (const [i, rim] of rims.entries()) {
      const yaw = i < 2 ? joint : 0;
      expect(rim.angle).toBeCloseTo(yaw);
      expect(rim.position.y).toBeCloseTo(
        (rim.position.x - pivot.x) * Math.tan(yaw),
      );
    }
  },
);

it.each([1, -1])(
  'zeigt Wand und Fenster des T-20-Führerhauses auf beiden Seiten nach außen (%s)',
  (side) => {
    const faces = assemblyFaces(
      placedT11Parts(0, false, undefined, 't20').filter(
        (q) => q.id === 't11:cab-side:' + side,
      ),
    ).filter(
      (f) => side * f.normal.y > 0.9 && f.points.every((q) => q.z > 2.8),
    );
    expect(faces.filter((f) => f.color === T11.green)).toHaveLength(14);
    expect(faces.filter((f) => f.color === T11.glass)).toHaveLength(2);
  },
);

it.each([1, -1])(
  'zeigt die Rauchkammerverkleidung der T 9.2 auf beiden Seiten nach außen (%s)',
  (side) => {
    const sheet = assemblyFaces(
      placedT11Parts(0, false, undefined, 't92').filter(
        (q) => q.id === 't11:mainz-smoke-side:' + side,
      ),
    ).filter((f) => {
      const xs = f.points.map((q) => q.x);
      return f.points.length === 4 && Math.max(...xs) - Math.min(...xs) > 1;
    });
    expect(sheet).toHaveLength(6);
    for (const f of sheet) expect(side * f.normal.y).toBeGreaterThan(0.1);
  },
);
