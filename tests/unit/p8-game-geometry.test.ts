import { level as comparison } from '../../src/test-levels/levels/p8-vergleich';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';
import { locomotiveComparisonGameSetup } from '../../src/review/locomotive-comparison-game-setup';
import { occupancy } from '../../src/simulation/track';
import { sample } from '../../src/simulation/geometry';
import { describe, expect, it } from 'vitest';
import { p8GameSetup } from '../../src/review/p8-game-setup';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { p8TrackMotion } from '../../src/rendering/p8-track';
import { placedP8Parts } from '../../src/rendering/p8-model';
import { P8_REST } from '../../src/rendering/p8-motion';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  locomotiveClass,
  locomotiveAllowed,
} from '../../src/simulation/locomotive-classes';
import {
  finishedLocomotive,
  finishedWagon,
} from '../../src/simulation/finished-vehicles';
import { p8ServicePoints } from '../../src/shared/p8-geometry';

describe('P8 im Spiel', () => {
  it('ist kaufbar und zieht einen D aus fertig modellierten Abteilwagen', () => {
    const s = p8GameSetup(),
      c = s.consists.find((c) => c.id === s.express!.consistId)!;
    const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
    expect(vehicles[0].model).toBe('Preußische P 8');
    expect(
      vehicles.slice(1).every((v) => {
        const c = wagonClass(v.model);
        return !!c && finishedWagon(c);
      }),
    ).toBe(true);
    expect(finishedLocomotive(locomotiveClass(vehicles[0].model)!)).toBe(true);
    expect(locomotiveAllowed(vehicles[0], 'D')).toBe(true);
    expect(vehicles.map((v) => v.length).every(Number.isFinite)).toBe(true);
  });

  it.each(
    [false, true].flatMap((curve) =>
      ['Badische P 8', 'Preußische P 8'].map((model) => ({ curve, model })),
    ),
  )(
    '$model teilt Versorgungspunkte mit dem getrennt geführten Tender, Kurve $curve',
    ({ curve, model }) => {
      const s = p8GameSetup(curve),
        v = s.vehicles[s.express!.locomotiveId];
      v.model = model;
      const poses = vehiclePartPoses(s, v.id),
        tender = poses.find((p) => p.partId === 'tender')!;
      const parts = placedP8Parts(tender.angle, 'tender');
      for (const [id, points] of [
        [
          'water:center',
          waterFillingAnchors(v.model, { x: 0, y: 0, angle: 0 }, { tender }),
        ],
        [
          'coal:fill',
          coalFillingAnchors(v.model, { x: 0, y: 0, angle: 0 }, { tender }),
        ],
      ] as const) {
        const model = assemblyAnchor(parts, 'p8', id)!;
        expect(points[0].position.x).toBeCloseTo(tender.x + model.x, 9);
        expect(points[0].position.y).toBeCloseTo(tender.y + model.y, 9);
        expect(points[0].position.z).toBeCloseTo(model.z, 9);
      }
      expect(p8ServicePoints('water')[0].part).toBe('tender');
    },
  );

  it('führt die drei Drehgestelle mit passenden Schwenkwinkeln und seitlichen Versätzen', () => {
    const s = p8GameSetup(true),
      v = s.vehicles[s.express!.locomotiveId];
    const engine = p8TrackMotion(s, v, 'engine'),
      tender = p8TrackMotion(s, v, 'tender');
    expect(Math.abs(engine.leadingYaw!)).toBeGreaterThan(0.001);
    expect(
      Math.abs(tender.tenderRearYaw! - tender.tenderFrontYaw!),
    ).toBeGreaterThan(0.001);
    for (const [variant, motion] of [
      ['engine', engine],
      ['tender', tender],
    ] as const) {
      const parts = placedP8Parts(0, variant, { ...P8_REST, ...motion });
      expect(
        parts.every((p) =>
          Number.isFinite(p.position.x + p.position.y + p.angle),
        ),
      ).toBe(true);
    }
  });
});

it('stellt alle vier fertigen Loks vollständig und auf gleicher Höhe im Bahnhof auf', () => {
  const s = locomotiveComparisonGameSetup();
  const trains = s.consists.filter((c) => !c.offstage);
  expect(trains).toHaveLength(4);
  expect(trains.map((c) => s.vehicles[c.vehicleIds[0]].model)).toEqual([
    'Preußische T 3',
    'Preußische T 11',
    'Preußische G 8.1',
    'Preußische P 8',
  ]);
  const fronts = trains.map(
    (c) => sample(s.network.edges[c.path[0].edgeId].geometry, c.head).x,
  );
  expect(Math.max(...fronts) - Math.min(...fronts)).toBeLessThan(0.001);
  const seen = s.consists.flatMap((c) => c.vehicleIds);
  expect(new Set(seen).size).toBe(Object.keys(s.vehicles).length);
  expect(occupancy(s).every((o) => Number.isFinite(o.low + o.high))).toBe(true);
});

it('verwendet im P-Dienst ausschließlich dreiachsige Abteil- und Gepäckwagen', () => {
  const s = compartmentCoachGameSetup();
  const train = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  expect(
    train.vehicleIds
      .slice(1)
      .map((id) => wagonClass(s.vehicles[id].model)!.mark),
  ).toEqual(['Pw3', 'B3', 'C3', 'C3', 'D3']);
});

it('besetzt die Badische P 8 in beiden Richtungen und trennt Lok und Tender', () => {
  const s = comparison.build();
  const v = s.vehicles['p8-baden'];
  expect(v.model).toBe('Badische P 8');
  expect(vehiclePartPoses(s, v.id).map((p) => p.partId)).toEqual([
    'engine',
    'tender',
  ]);
  for (const end of [-1, 1] as const) {
    const ids = locomotivePersonnel(v, true, end).map((p) => p.id);
    for (const role of ['driver', 'fireman'])
      expect(ids.some((id) => id.startsWith('personnel:' + role))).toBe(true);
    expect(shunterAnchor(v, end)).toBeTruthy();
    expect(shunterAnchor(v, end)).toEqual(
      shunterAnchor(s.vehicles['p8-preussen'], end),
    );
  }
});
