import { it, expect } from 'vitest';
import type {
  RegionDefinition,
  RegionalPlace,
} from '../../src/levels/regions/definition';
import { regionIndex, regionFor } from '../../src/levels/regions';
import {
  validateDefinition,
  validateStation,
} from '../../src/levels/regions/validation';
import { townIndustry } from '../../src/levels/regions/economy';
import { store } from '../../src/levels/industry-kit';
import { levelData } from '../../src/levels/catalog';
import { regionalIndustries } from '../../src/levels/network/regional-sites';
import { passengerPlan } from '../../src/simulation/passenger-plan';
import { districtFormations } from '../../src/simulation/district-formation';
import { deliveryRuns } from '../../src/simulation/district-deliveries';
import { regionalDepotPlan } from '../../src/simulation/depot-plan';
import { districtScene } from '../../src/ui/line-overview/map-scene';
import type { DistrictFreight } from '../../src/shared/district-freight';

function town(id: string, name: string, x: number): RegionalPlace {
  const profile = townIndustry({
    id,
    name,
    goods: { Kohle: 10 },
    hours: [[6, 16]],
  });
  return {
    name,
    size: 'dorf',
    tracks: 2,
    dwell: 60,
    at: [x, 100],
    yard: {
      head: 'Nord',
      tracks: [{ id: 'H', length: 180, roles: ['receive'] }],
    },
    economy: { kind: 'town', profile },
  };
}

function example(): RegionDefinition {
  const site = {
    ...townIndustry({
      id: 'werk',
      name: 'Umschlag',
      goods: {},
      hours: [[6, 16]],
      stores: [store('Kohle', 'output', [80, 20, 0, 0])],
    }),
    external: false,
  };
  return {
    id: 'heide',
    name: 'Heide',
    at: [220, 90],
    places: {
      knoten: {
        ...town('knoten', 'Knoten', 0),
        economy: { kind: 'sites', sites: [site], exchange: { Kohle: 'werk' } },
      },
      mitte: town('mitte', 'Mitte', 200),
      ende: town('ende', 'Ende', 400),
    },
    lines: [
      { a: 'knoten', b: 'mitte', meters: 3000, sections: 3 },
      { a: 'mitte', b: 'ende', meters: 2000, sections: 1 },
    ],
    borders: [
      {
        id: 'fern',
        name: 'Fernland',
        via: 'knoten',
        meters: 5000,
        sections: 2,
        at: [0, 0],
        size: 'stadt',
      },
    ],
    passengers: {
      dwell: 90,
      lines: {
        kurz: {
          category: 'P',
          route: [
            ['knoten', 'mitte', 'ende'],
            [200, 180],
          ],
        },
      },
      duties: [
        {
          line: 'kurz',
          engine: 't8',
          cars: ['prCi91'],
          pairs: [[805, '08:00', '09:00']],
        },
      ],
    },
    distribution: {
      hub: 'knoten',
      paths: { mitte: ['mitte'], ende: ['mitte', 'ende'] },
      stores: ['werk'],
      replenishable: [],
      transferEngine: 't93',
      transferSpeed: 36,
      importSpeed: 36,
      maxLength: 180,
      maxWagons: 2,
      wait: 60,
      collectionWindow: 100,
      headway: 200,
      minimum: {},
      imports: [
        {
          number: 9900,
          returnNumber: 9901,
          engine: 'Preußische G 12.1',
          path: ['fern', 'knoten'],
          offset: 120,
          lots: [['Kohle', 'omk', 4]],
        },
      ],
    },
    depots: [
      { home: 'fern' },
      {
        home: 'knoten',
        reserves: [
          {
            model: 'T 8',
            task: 'Reserve',
            per: 3,
            groups: [['passenger', ['knoten']]],
          },
        ],
      },
    ],
  };
}

it('trennt Netz, Trassen und Fahrzeugpläne mehrerer Bezirke am selben Tag', () => {
  const r = example(),
    original = regionFor('westhafen');
  const stations = regionIndex([original, r]);
  expect(stations.get('ende')).toBe(r);
  expect(stations.get('kleinwalde')).toBe(original);
  const before = passengerPlan(0, original);
  const duties = passengerPlan(0, r);
  expect(duties).toHaveLength(1);
  expect(duties[0].km).toBe(10);
  expect(duties[0].runs[0].path.calls.at(-1)?.arrival).toBe(8 * 3600 + 470);
  expect(passengerPlan(0, original)).toBe(before);
  expect(districtScene(r).places.map((p) => p.name)).toEqual([
    'Knoten',
    'Mitte',
    'Ende',
    'Fernland',
  ]);
  expect(districtScene(r).lines.map((l) => l.sections)).toEqual([3, 1, 2]);
});

it('bildet aus dem eigenen Zugplan des Bezirks Dg, Übergaben und Reserven', () => {
  const r = example();
  const { trains, coal } = districtFormations(new Map([['Kohle', 100]]), 0, r);
  const [train] = trains;
  expect(train.number).toBe(9900);
  expect(train.calls.at(-1)).toMatchObject({ station: 'knoten', time: 620 });
  expect(train.wagons).toHaveLength(2);
  train.wagons[0].destination = 'ende';
  train.wagons[1].destination = 'mitte';
  const plan: DistrictFreight = { day: 0, next: 0, reserve: {}, trains, coal };
  const runs = deliveryRuns(plan, false, r);
  expect(runs).toHaveLength(1);
  expect(runs[0].calls.map((c) => [c.station, c.time])).toEqual([
    ['knoten', 680],
    ['mitte', 980],
    ['ende', 1240],
  ]);
  train.arrived = 620;
  expect(regionalDepotPlan(r, { district: plan }, 0)).toMatchObject([
    { home: 'Fernland', goods: 1, external: true },
    { home: 'Knoten', goods: 1, reserve: 1, passenger: 1 },
  ]);
});

it('übernimmt beim Ausbau des Ortes dessen vorhandenen Verbrauch genau einmal', () => {
  const r = example();
  const demo = townIndustry({
    id: 'rampe',
    name: 'Rampe',
    hours: [[8, 10]],
    goods: { Kohle: 90 },
  });
  const sites = regionalIndustries(
    { id: 'mitte', sites: [{ ...demo, external: false }] },
    r,
  );
  const ramp = sites.find((x) => x.id === 'rampe')!;
  expect(ramp.recipes[0].inputs).toEqual([{ commodity: 'Kohle', amount: 1 }]);
  expect(ramp.hours).toEqual([[6, 16]]);
  expect(sites.find((x) => x.id === 'mitte')?.recipes).toEqual([]);
  expect(sites.find((x) => x.id === 'ende')?.recipes).toHaveLength(1);
  expect(sites.some((x) => x.id === 'westhafen')).toBe(false);
});

it('weist kollidierende Ortskennungen und unvollständige Fahrwege zurück', () => {
  const r = example();
  expect(() => regionIndex([r, { ...example(), id: 'anderer' }])).toThrow(
    /Mehrdeutige Stationskennung/,
  );
  r.distribution.paths.ende = ['ende'];
  expect(() => validateDefinition(r)).toThrow(/Fehlende Strecke/);
  const level = levelData('westhafen');
  expect(() =>
    validateStation(
      regionFor(level.id),
      { ...level, links: { connections: [] } },
      level.regional!,
    ),
  ).toThrow(/Anschluss/);
});
