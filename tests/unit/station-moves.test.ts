import { expect, it } from 'vitest';
import type { Move } from '../../src/simulation/through-routes';
import { throughMoves } from '../../src/simulation/through-routes';
import {
  freightCollectMoves,
  freightInboundMoves,
  passengerMoves,
} from '../../src/simulation/station-moves';
import { createWorld } from '../../src/simulation/world';

const { network } = createWorld();
const EAST_LINE = ['approachEast', 'east'];
const EAST_HEAD = ['east', 'ef', 'de'];
const WEST_HEAD = ['west', 'lead'];
const TO_EAST = ['g1', 'de', 'ef', 'east', 'approachEast'];
const harpEast = (t: string) =>
  t === 'g2' ? ['cd2'] : t === 'g4' ? ['cd2', 'cd', 'g4o'] : ['cd2', 'cd'];
const harpWest = (t: string) => (t === 'g2' ? ['ab', 'g2w'] : ['ab', 'ab2']);
const harpWestIn = (t: string) =>
  t === 'g2' ? ['g1w', 'ekwSlip', 'ekwLead'] : ['ab', 'ab2'];

const legacy: Record<string, Move[]> = {
  passengerWest: [
    { passes: EAST_LINE, stand: ['east'] },
    { passes: ['east', 'ef', 'de', 'g1'], stand: ['g1'] },
    { passes: ['g1', 'west', 'lead'], stand: [] },
  ],
  passengerEast: [
    { passes: ['lead'], stand: ['lead'] },
    { passes: ['lead', 'west', 'g1'], stand: ['g1'] },
    { passes: TO_EAST, stand: [] },
  ],
};
for (const track of ['g2', 'g3', 'g4']) {
  legacy[`west-${track}`] = [
    { passes: EAST_LINE, stand: ['east'] },
    { passes: [...EAST_HEAD, ...harpEast(track), track], stand: [track] },
    { passes: [track, ...harpWest(track), ...WEST_HEAD], stand: [] },
  ];
  legacy[`east-${track}`] = [
    { passes: ['lead'], stand: ['lead'] },
    { passes: [...WEST_HEAD, ...harpWestIn(track), track], stand: [track] },
    {
      passes: [track, ...harpEast(track), ...EAST_HEAD, ...EAST_LINE],
      stand: [],
    },
  ];
}
legacy['west-none'] = [
  { passes: EAST_LINE, stand: ['east'] },
  { passes: [...EAST_HEAD, 'g1', ...WEST_HEAD], stand: [] },
];
legacy['east-none'] = [
  { passes: ['lead'], stand: ['lead'] },
  { passes: [...WEST_HEAD, 'g1', ...EAST_HEAD, ...EAST_LINE], stand: [] },
];

for (const [key, moves] of Object.entries(legacy)) {
  for (const move of moves) {
    const main = key.startsWith('passenger') ? 'g0' : 'g1';
    const passes = move.passes;
    move.passes = passes.flatMap((edge) =>
      edge === 'g1'
        ? [
            ...(passes.includes('west') ? ['g1w', 'g1x'] : []),
            main,
            ...(passes.includes('de') ? ['g1e'] : []),
          ]
        : [edge],
    );
    move.stand = move.stand.map((edge) => (edge === 'g1' ? main : edge));
  }
}

function derived(): Record<string, Move[]> {
  const out: Record<string, Move[]> = {
    passengerWest: passengerMoves(network, 'westbound'),
    passengerEast: passengerMoves(network, 'eastbound'),
    freightInbound: freightInboundMoves(network),
  };
  for (const siding of ['g2', 'g3', 'g4', null]) {
    const key = siding ?? 'none';
    out[`west-${key}`] = throughMoves(network, 'express', {
      direction: 'westbound',
      siding,
    });
    out[`east-${key}`] = throughMoves(network, 'express', {
      direction: 'eastbound',
      siding,
    });
    if (siding) out[`collect-${siding}`] = freightCollectMoves(network, siding);
  }
  return out;
}

it('leitet die Fahrwegmodelle der Betriebsstelle aus Netz und Portalen ab', () => {
  const moves = derived();
  for (const [key, expected] of Object.entries(legacy)) {
    const actual = moves[key];
    expect(actual.length, key).toBe(expected.length);
    actual.forEach((move, i) => {
      expect(move.stand, `${key} ${i}`).toEqual(expected[i].stand);
      if (i === 0)
        expect(move.passes[0], `${key} Einfahrt`).toBe(expected[0].passes[0]);
      for (const edge of move.passes)
        expect(expected[i].passes, `${key} ${i} ${edge}`).toContain(edge);
    });
  }
});

it('lässt nur bisher zu weit gefasste Harfengleise weg', () => {
  const moves = derived();
  const dropped: string[] = [];
  for (const [key, expected] of Object.entries(legacy))
    expected.forEach((move, i) => {
      for (const edge of new Set(move.passes))
        if (!moves[key][i].passes.includes(edge))
          dropped.push(`${key}/${i}/${edge}`);
    });
  expect(dropped).toEqual([]);
});

it('berücksichtigt den abgestellten Pw während der gesamten Umfahrung im Bahnhof', () => {
  const selected = {
    stationId: 'falkenried',
    stop: { edgeId: 'g4', distance: 100 },
    pwTurnTracks: { holding: 'g1', bypass: 'g0' },
  };
  const inbound = freightInboundMoves(network, selected);
  expect(inbound).toHaveLength(9);
  expect(inbound[1].stand).toEqual(['g4']);
  expect(inbound[5].passes).toContain('g0');
  for (const move of inbound.slice(3, 8)) expect(move.stand).toContain('g1');
  expect(inbound.at(-1)!.stand).toEqual([]);
  const collect = freightCollectMoves(network, 'g3', selected);
  expect(collect).toHaveLength(8);
  expect(collect[6].stand).toEqual(['g3']);
  for (const move of collect.slice(0, 5)) expect(move.stand).toContain('g1');
});
