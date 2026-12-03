import { expect, it } from 'vitest';
import {
  flankNeeds,
  flankProtection,
} from '../../src/simulation/flank-protection';
import type { Network } from '../../src/shared/types';

function edge(id: string, from: string, to: string, length: number) {
  return {
    id,
    name: id,
    from,
    to,
    speedLimit: 8,
    geometry: { segments: [], samples: [], length, minRadius: null },
  };
}

function network(): Network {
  return {
    nodes: {},
    edges: Object.fromEntries(
      [
        edge('ab', 'a', 'b', 100),
        edge('bc', 'b', 'c', 120),
        edge('bd', 'b', 'd', 80),
        edge('de', 'd', 'e', 90),
        edge('df', 'd', 'f', 90),
      ].map((e) => [e.id, e]),
    ),
    switches: [
      {
        id: 'S1',
        nodeId: 'b',
        stem: 'ab',
        branches: ['bc', 'bd'],
        active: 'bc',
      },
      {
        id: 'S2',
        nodeId: 'd',
        stem: 'de',
        branches: ['bd', 'df'],
        active: 'bd',
      },
    ],
    interlockings: [],
    turnouts: [],
    crossings: [],
    signals: [],
    stopMarkers: [],
    portals: [],
  } as unknown as Network;
}

it('findet eine Schutzweiche, die vom Zweig her erreicht wird, in abweisender Lage', () => {
  const n = network();
  const need = flankProtection(n, n.switches[0], 'bd');
  expect(need).toEqual({
    protects: 'S1',
    switches: [{ switchId: 'S2', branch: 'df' }],
    signals: [],
  });
  const needs = flankNeeds(n, [
    { edgeId: 'ab', direction: 1 },
    { edgeId: 'bc', direction: 1 },
  ]);
  expect(needs.map((x) => x.protects)).toEqual(['S1']);
});

it('bevorzugt ein zur Weiche zeigendes Gleissperrsignal vor weiteren Elementen', () => {
  const n = network();
  n.signals.push({
    id: 'Sp',
    name: 'Sp',
    kind: 'ground',
    position: { edgeId: 'bd', distance: 30, direction: -1 },
    interlockingId: 'X',
    enabled: true,
  });
  expect(flankProtection(n, n.switches[0], 'bd')).toEqual({
    protects: 'S1',
    switches: [],
    signals: ['Sp'],
  });
});

it('sucht nur im Nahbereich', () => {
  const n = network();
  n.edges.bd.geometry.length = 400;
  expect(flankProtection(n, n.switches[0], 'bd').switches).toEqual([]);
});
