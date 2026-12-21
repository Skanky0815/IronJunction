import { it, expect } from 'vitest';
import type { Settlement, Town } from '../../src/levels/scenery';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { stationKeys } from '../../src/shared/district';
import { townSettlementSites } from '../../src/rendering/town-house-settlement';
import { townSidewalkParts } from '../../src/rendering/town-house-sidewalks';
import { urbanLamps } from '../../src/rendering/town-house-urban-blocks';
import { settlementAreas } from '../../src/rendering/town-house-green-layout';
import { streetPaths } from '../../src/rendering/worker-house-sites';
import { plazaPaving } from '../../src/rendering/town-house-oval';

const plan: Settlement = {
  streets: [],
  fronts: [],
  workers: [],
  plazas: [],
  trees: [],
  furniture: [],
  yard: 1,
  estateYard: 2,
  lamps: [],
};
const town: Town = {
  blocks: [],
  buildings: [],
  lamps: [],
  replace: [],
  rows: [],
};
it.each(stationKeys)(
  '%s plant nur die eigenen Stadtteile und Zufahrten',
  (id) => {
    const n = startStation(id, false).network;
    const data = levelData(id).map.scenery;
    const sites = (data.layout?.(n) ?? []).flatMap((d) =>
      d.kind === 'townHouses' ? townSettlementSites(d.housing) : [],
    );
    if (id === 'falkenried') {
      const district = data.settlement!.urban!;
      expect(urbanLamps(district).filter((p) => p.y < 350)).toHaveLength(38);
      expect(urbanLamps(district).filter((p) => p.y > 350)).toHaveLength(64);
      expect(
        townSettlementSites(district).filter((s) => s.sign === 'BUCHHANDLUNG'),
      ).toHaveLength(2);
      expect(district.infill).toHaveLength(10);
    } else expect(data.settlement).toBeUndefined();
    if (id === 'westhafen') expect(sites.length).toBeGreaterThan(25);
    else expect(sites).toEqual([]);
    if (id === 'kleinwalde') {
      const { drives } = data.farmland!;
      const entrances = drives.filter(([, z]) => z === 0.01);
      expect(entrances).toHaveLength(13);
      for (const [v] of entrances) expect([v[5], v[7]]).toEqual([-27, -27]);
      expect(drives.some(([v]) => v[0] < -400)).toBe(true);
      for (const [v] of drives)
        expect(v.length === 8 && v.every(Number.isFinite)).toBe(true);
    }
  },
);
it('legt abweichende Häuserzeilen mit passendem Gehweg und Schildern an', () => {
  const data: Town = {
    ...town,
    rows: [
      {
        x: 10,
        y: 15,
        count: 3,
        dx: 0,
        dy: 12,
        angle: Math.PI / 2,
        signs: { 2: 'ATELIER' },
      },
    ],
    paving: {},
  };
  const sites = townSettlementSites(data);
  expect(sites.map((p) => p.y)).toEqual([15, 27, 39]);
  expect(sites[2].sign).toBe('ATELIER');
  const walk = townSidewalkParts(plan, data)[0].shapes[0];
  expect(walk).toMatchObject({
    kind: 'surface',
    points: expect.arrayContaining([
      expect.objectContaining({ y: expect.closeTo(44.8) }),
    ]),
  });
});
it('verwendet je Block nur angegebene Laternen und Läden', () => {
  const block = {
    left: -80,
    top: -90,
    width: 43.2,
    height: 20,
    across: 2,
    along: 0,
    seed: 3,
  };
  const data = { ...town, blocks: [block] };
  expect(urbanLamps(data)).toEqual([]);
  expect(townSettlementSites(data).some((s) => s.sign)).toBe(false);
  const local = {
    ...town,
    blocks: [
      {
        ...block,
        lamps: [{ x: -71, y: -68 }],
        shops: { front: { 0: 'MARKT' } },
      },
    ],
  };
  expect(urbanLamps(local)).toEqual([{ x: -71, y: -68 }]);
  expect(
    townSettlementSites(local)
      .filter((s) => s.sign)
      .map((s) => s.sign),
  ).toEqual(['MARKT']);
});
it('verbindet Straßen mit dem Gelände auch ohne Gasthof oder Toilettenhaus', () => {
  const data = { ...town, paving: { innWalk: true, toiletWalkFrom: 12 } };
  expect(townSidewalkParts(plan, data)).toEqual([]);
  const p = {
    ...plan,
    streets: [
      { x: 40, y: 20, width: 6, depth: 13, approach: 2 },
      { x: 0, y: 8, width: 40, depth: 4 },
    ],
  };
  expect(settlementAreas(p)[0].outline[0]).toEqual({ x: 40, y: 18 });
  expect(townSidewalkParts(p, data)[0].shapes).toHaveLength(2);
  expect(
    streetPaths({
      x: 8,
      y: 25,
      variant: 'single',
      angle: 0,
      paths: [2],
      gate: 4,
      pathEnd: 11,
    }).shapes[0],
  ).toMatchObject({ size: { y: 7 } });
});
it('pflastert eigene Plätze mit oder ohne Verkehrsinsel und Baumöffnung', () => {
  const outline = [
    { x: 0, y: 0 },
    { x: 30, y: 0 },
    { x: 30, y: 20 },
    { x: 0, y: 20 },
  ];
  const outer = { x: 15, y: 10, rx: 9, ry: 6 };
  expect(plazaPaving({ outline })).toHaveLength(2);
  const island = plazaPaving({ outline, island: { outer } });
  const pit = plazaPaving({
    outline,
    island: { outer, pit: { x: 14, y: 10, rx: 2, ry: 1 } },
  });
  expect(island.length).toBeGreaterThan(2);
  expect(pit.length).toBeGreaterThan(island.length);
});
