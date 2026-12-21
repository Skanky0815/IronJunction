import { directionalPortals } from '../../src/levels/network/connections';
import { buildTestLevel } from '../../src/test-levels/levels';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import {
  levelData,
  networkLevel,
  stateLevel,
  stationLevels,
} from '../../src/levels/catalog';
import { stationDefinition, startStation } from '../../src/simulation/district';
import { initializeLevel } from '../../src/simulation/world';
import { activeIndustries } from '../../src/simulation/industries';
import { duties } from '../../src/simulation/level-services';
import { depot } from '../../src/simulation/level-depot';
import { localTracks } from '../../src/simulation/level-shunting';
import { freightPlan } from '../../src/simulation/level-freight';
import { interlockingPlan } from '../../src/shared/level-interlocking';

it.each(stationKeys)(
  'ordnet alle Betriebsdaten in %s derselben Definition zu',
  (id) => {
    const level = levelData(id);
    const s = startStation(id);
    expect(stationDefinition(id).id).toBe(id);
    expect(networkLevel(s.network)).toBe(level);
    expect(stateLevel(s)).toBe(level);
    expect(s.network.stations?.[0]).toMatchObject({
      name: level.station.name,
      id: level.station.id,
    });
    expect(freightPlan(s)).toBe(level.freight);
    expect(duties(s)).toBe(level.duties);
    expect(localTracks(s.network)).toBe(level.shunting);
    expect(interlockingPlan(s.network)).toBe(level.interlocking);
    expect(depot(s.network)).toBe(level.depot);
    expect(activeIndustries(s)).toEqual(level.sites);
    expect(level.id).toBe(id);
    const other = startStation(id);
    expect(other.network).not.toBe(s.network);
    const node = Object.keys(s.network.nodes)[0];
    const edge = Object.keys(s.network.edges)[0];
    const point = other.network.nodes[node].point;
    const x = point.x;
    s.network.nodes[node].point.x += 17;
    expect(point.x).toBe(x);
    expect(other.network.edges[edge].geometry.segments[0][0]).not.toBe(
      s.network.edges[edge].geometry.segments[0][0],
    );
    const servicePortals = directionalPortals(level.links);
    expect(other.network.stations).toEqual([
      { ...level.station, ...(servicePortals ? { servicePortals } : {}) },
    ]);
    expect(other.network.lines[0]).not.toBe(level.links.connections[0].line);
    expect(other.network.portals.every((p) => p.link.kind === 'virtual')).toBe(
      true,
    );
    if (level.station.platforms)
      expect(other.network.stations![0].platforms).not.toBe(
        level.station.platforms,
      );
    if (s.network.quay) expect(other.network.quay).not.toBe(s.network.quay);
    expect(other.network.stations?.[0].trackIds).not.toBe(
      s.network.stations?.[0].trackIds,
    );
    expect(s.network.stations?.[0].trackIds).not.toBe(level.station.trackIds);
    expect(s.interlockingMode).toBe(level.interlockingMode);
    expect(other.vehicles).not.toBe(s.vehicles);
    expect(other.economy.industries).not.toBe(s.economy.industries);
  },
  30000,
);
it('verhindert die Zuordnung eines fremden Gleisnetzes', () => {
  expect(new Set(stationLevels.map((x) => x.station.id)).size).toBe(
    stationKeys.length,
  );
  const other = stationDefinition('kleinwalde').network;
  expect(() =>
    initializeLevel(
      { ...stationDefinition('westhafen'), network: other },
      true,
    ),
  ).toThrow(/Gleisnetz/);
});

it('verwendet im Westhafener Testaufbau dasselbe Gleisnetz wie im Spiel', () => {
  const scene = buildTestLevel('westhafen-personenbahnhof');
  const network = stationDefinition('westhafen').network();
  expect(scene.network.stations).toEqual(network.stations);
  expect(scene.network.switches).toEqual(network.switches);
  expect(scene.network.portals).toEqual(network.portals);
  expect(Object.keys(scene.network.edges)).toEqual(Object.keys(network.edges));
  expect(scene.consists.map((c) => c.id)).toEqual(['personenzug']);
}, 30000);
