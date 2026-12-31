import { afterEach, describe, it, expect, vi } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { buildTestLevel } from '../../src/test-levels/levels';
import { roadPlan } from '../../src/rendering/road-plan';
import { roadCrossings } from '../../src/rendering/road-crossing-site';
import { roadCrossingMotion } from '../../src/rendering/road-crossing-state';
import { wireRoadCover } from '../../src/rendering/wire-road-ducts';
import { scenePlan } from '../../src/rendering/scene-mode';
import { accessPaths } from '../../src/rendering/terrain/access-paths';
import { straightRoad, type Road } from '../../src/levels/roads';

afterEach(() => vi.unstubAllGlobals());
describe('Straßen und Übergänge aus Leveldaten', () => {
  it('hält die Landstraße und die Zufahrten in Falkenried', () => {
    const n = startStation('falkenried', false).network;
    expect(roadCrossings(n)).toMatchObject([
      {
        site: { edgeId: 'de', x: 1160, y: expect.closeTo(350, 8), width: 12 },
        spacing: 0,
      },
    ]);
    expect(accessPaths(n).filter((p) => p.width === 6)).toHaveLength(3);
    expect(wireRoadCover(n)({ x: 1160, y: 350 })).toBe(true);
  });
  it('deckt Drahtzüge auch an Kleinwaldes Wegen ohne Schranke ab', () => {
    const n = startStation('kleinwalde', false).network;
    expect(roadCrossings(n)).toEqual([]);
    const cover = wireRoadCover(n);
    for (const route of roadPlan(n).routes)
      for (const p of route.points) expect(cover(p)).toBe(true);
    for (const [x, y] of [
      [30, -25],
      [269, -22],
      [263, -10],
      [278, -10],
      [270, -7],
    ])
      expect(cover({ x, y })).toBe(true);
    expect(wireRoadCover(n)({ x: 1160, y: 350 })).toBe(false);
  });
  it('sichert beide Gleise in Westhafen auch ohne dekorative Kulisse', () => {
    vi.stubGlobal('window', { location: { search: '?kulisse=aus' } });
    const s = startStation('westhafen', false),
      n = s.network;
    expect(scenePlan(n)).toBeUndefined();
    expect(roadCrossings(n)).toMatchObject([
      {
        site: { edgeId: 'g1o', x: 687, y: 55, width: 6.9 },
        second: { edgeId: 'gnel', y: 50.5 },
        spacing: 4.5,
      },
    ]);
    const [{ site, second }] = roadCrossings(n);
    expect(wireRoadCover(n)(site)).toBe(true);
    const motion = () =>
      roadCrossingMotion(s, site, undefined, s.time, second).open;
    expect(motion()).toBe(1);
    for (const { edgeId, distance } of [site, second!]) {
      s.reservations.push({
        id: 'gate',
        consistId: 'c1',
        mode: 'train',
        phase: 'set',
        released: false,
        start: 0,
        headAtStart: 0,
        end: distance + 1,
        sections: [
          {
            edgeId,
            low: distance - 1,
            high: distance + 1,
            legIndex: 0,
            releaseAt: distance + 1,
          },
        ],
        switches: [],
        crossings: [],
        signals: [],
        flankSwitches: [],
        flankSignals: [],
      });
      expect(motion()).toBe(0);
      s.reservations.pop();
    }
  });
  it('trennt zwei Übergänge auf demselben Netz und ignoriert unbenannte Kreuzungen', () => {
    const s = startStation('westhafen', false);
    const routes: Road[] = ['g1o', 'gnel'].map((edge) => ({
      ...straightRoad([687, 40, 687, 65], 7),
      crossings: [{ segment: 0, tracks: [edge] }],
    }));
    routes.push(straightRoad([688, 40, 688, 65], 6));
    s.network = { ...s.network, stations: [], isolatedRoads: { routes } };
    const groups = roadCrossings(s.network);
    expect(groups.map((g) => g.site.edgeId)).toEqual(['g1o', 'gnel']);
    const frames = groups.map(({ site }, i) =>
      roadCrossingMotion(s, site, { time: 0, open: i }, 3),
    );
    expect(frames.map((f) => f.open)).toEqual([0.25, 1]);
  });
  it('nutzt bei gleicher Gleisgeometrie ausschließlich die expliziten Teststraßen', () => {
    const { network } = buildTestLevel('e2e-strassenschranke');
    expect(roadCrossings(network)[0].site.edgeId).toBe('querung');
    const empty = { ...network, isolatedRoads: undefined };
    expect(roadCrossings(empty)).toEqual([]);
    expect(wireRoadCover(empty)({ x: 1160, y: 350 })).toBe(false);
    expect(accessPaths(empty)).toEqual([]);
  });
});

it('deckt Drahtzüge vor dem Kohlebansen der Ladestraße ab', () => {
  const cover = wireRoadCover(startStation('falkenried', false).network);
  expect(cover({ x: 840, y: 324.4 })).toBe(true);
  expect(cover({ x: 840, y: 327 })).toBe(false);
  expect(cover({ x: 826, y: 324.4 })).toBe(false);
});
