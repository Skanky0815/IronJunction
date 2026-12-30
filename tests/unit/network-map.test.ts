import { describe, expect, it } from 'vitest';
import { stationLevels } from '../../src/levels/catalog';
import { NEIGHBOURS } from '../../src/levels/network/rail-network';
import { realmNetwork } from '../../src/levels/network/realm';
import {
  GRAPH_STATIONS,
  lineId,
  STATION_LINES,
} from '../../src/levels/network/station-graph';
import { regionScene } from '../../src/ui/line-overview/map-scene';

describe('Netz um den Dienstort', () => {
  it('übernimmt jede Strecke und Länge aus den Stationsdaten', () => {
    for (const level of stationLevels)
      for (const { neighbour, segment } of level.links.connections) {
        const line = STATION_LINES.find(
          (l) => l.id === lineId(level.id, neighbour),
        );
        expect(line?.meters).toBe(segment.meters);
      }
  });

  it('führt jeden Bahnhof einmal mit Ort und Größe', () => {
    expect(GRAPH_STATIONS.map((s) => s.id).sort()).toEqual(
      Object.keys(NEIGHBOURS).sort(),
    );
    for (const { at, size } of GRAPH_STATIONS) {
      expect(at).toHaveLength(2);
      expect(size).toBeTruthy();
    }
  });
});

describe('Netz der Länderbahnen', () => {
  const realm = realmNetwork();
  const names = realm.regions.flatMap((r) => r.towns.map(([name]) => name));

  it('verbindet nur bekannte, eindeutige Orte', () => {
    expect(new Set(names).size).toBe(names.length);
    for (const [from, to] of realm.lines)
      for (const town of [from, to]) expect(names).toContain(town);
    for (const { towns } of realm.regions)
      for (const [, , parent] of towns.slice(1))
        expect(towns.some(([name]) => name === parent)).toBe(true);
  });

  it.each(realm.regions.map((r) => [r.name, r] as const))(
    'legt in %s keine zwei Zeichen auf dieselbe Stelle',
    (_, region) => {
      const { places, borders } = regionScene(realm, region);
      const spots = [...places, ...borders].map(({ x, y }) => `${x},${y}`);
      expect(new Set(spots).size).toBe(spots.length);
      expect(borders.length).toBeGreaterThan(0);
    },
  );
});
