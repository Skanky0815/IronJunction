import type { Network, Signal } from '../../shared/types';
import { LINE_LAYOUT as L, eastLine, westLine } from './line-layout';
import {
  at,
  signal,
  beforeEnd,
  afterStart,
  back,
  blockSignals,
} from '../signal-kit';

const HARP_GROUP = () => ['g2', 'g3', 'g4'];

function stationExitSignals(network: Network): Signal[] {
  return [
    signal(
      'P',
      'Gruppenausfahrt Übergabe I / II / III · Ost',
      'semaphore',
      beforeEnd(network, 'cd2'),
      'Fo',
      { groupEdges: HARP_GROUP(), arms: 1 },
    ),
    signal(
      'Q',
      'Gruppenausfahrt West · Übergabe I / II / III',
      'semaphore',
      afterStart(network, 'ab'),
      'Fw',
      { groupEdges: HARP_GROUP(), arms: 1 },
    ),
    signal(
      'P2',
      'Gleis 2 · Ausfahrt Ost',
      'semaphore',
      platformExitPosition(network, 'g1', 1),
      'Fo',
      { arms: 1 },
    ),
    ...platformShuntSignals(network),
  ];
}

function platformShuntSignals(network: Network): Signal[] {
  return [
    signal(
      'Sp2o',
      'Gleis 2 · Rangieren Ost',
      'ground',
      back(platformExitPosition(network, 'g1', 1), 5),
      'Fo',
      { trainControlledBy: 'P2' },
    ),
    signal(
      'Sp2w',
      'Gleis 2 · Rangieren West',
      'ground',
      back(platformExitPosition(network, 'g1', -1), 5),
      'Fw',
      { trainControlledBy: 'Q2' },
    ),
  ];
}

function entrySignals(network: Network): Signal[] {
  return [
    signal(
      'Q2',
      'Gleis 2 · Ausfahrt West',
      'semaphore',
      platformExitPosition(network, 'g1', -1),
      'Fw',
      { arms: 1 },
    ),
    signal('N', 'Einfahrt Ost', 'semaphore', eastLine(L.entry, true), 'Fo', {
      arms: 2,
    }),
    signal(
      'Vn',
      'Vorsignal der Einfahrt N',
      'distant',
      eastLine(L.entryDistant, true),
      'Fo',
      { distantFor: 'N' },
    ),
  ];
}

const HARP_SIGNAL_OFFSET = 80;

function harpWestDistance(network: Network, edgeId: string) {
  const start = (id: string) => network.nodes[network.edges[id].from].point.x;
  return HARP_SIGNAL_OFFSET + start('g3') - start(edgeId);
}

function harpTrackSignals(network: Network): Signal[] {
  return HARP_GROUP().flatMap((edgeId, i) => [
    signal(
      `Sp${i + 3}w`,
      `Gleis ${i + 3} · West`,
      'ground',
      at(edgeId, harpWestDistance(network, edgeId), -1),
      'Fw',
    ),
    signal(
      `Sp${i + 3}o`,
      `Gleis ${i + 3} · Ost`,
      'ground',
      edgeId === 'g4'
        ? beforeEnd(network, 'g4')
        : at(
            edgeId,
            network.edges[edgeId].geometry.length - HARP_SIGNAL_OFFSET,
            1,
          ),
      'Fo',
    ),
  ]);
}

function sidingSignals(network: Network): Signal[] {
  return [
    signal('SpS', 'Sägewerk', 'ground', afterStart(network, 'sawLead'), 'Fo'),
    signal(
      'SpG',
      'Ladegleis Güterschuppen',
      'ground',
      afterStart(network, 'goodsLead'),
      'Fo',
    ),
    signal(
      'SpM',
      'Schotterwerk',
      'ground',
      afterStart(network, 'mineLead'),
      'Fo',
    ),
  ];
}

function shuntingSignals(): Signal[] {
  return [
    signal('SpD', 'Bw · Ausfahrt', 'ground', at('bwLead', 34, -1), 'Fw'),
    signal('SpW', 'Westkopf · Rangieren', 'ground', at('west', 180, 1), 'Fw', {
      shuntOnly: true,
    }),
    signal('SpO', 'Ostkopf · Rangieren', 'ground', at('de', 60, -1), 'Fo', {
      shuntOnly: true,
    }),
  ];
}

function westernLineSignals(): Signal[] {
  return [
    signal('A', 'Einfahrt West', 'semaphore', westLine(L.entry, true), 'Fw'),
    signal(
      'Va',
      'Vorsignal der Einfahrt A',
      'distant',
      westLine(L.entryDistant, true),
      'Fw',
      { distantFor: 'A' },
    ),
  ];
}

export function buildSignals(network: Network): Signal[] {
  return [
    ...stationExitSignals(network),
    ...newPlatformSignals(network),
    ...entrySignals(network),
    ...harpTrackSignals(network),
    ...sidingSignals(network),
    ...shuntingSignals(),
    ...westernLineSignals(),
    ...eastBlocks(),
    ...westBlocks(),
  ];
}

const eastBlocks = () =>
  blockSignals('Bk', [
    {
      main: 'Bk1',
      distant: 'Vbk1',
      name: 'Blocksignal Lindenau · Einfahrt',
      position: eastLine(L.block, true),
      advance: eastLine(L.blockDistant, true),
    },
    {
      main: 'Bk2',
      distant: 'Vbk2',
      name: 'Blocksignal Lindenau · Ausfahrt',
      position: eastLine(L.block, false),
      advance: eastLine(L.exitDistant, false),
    },
  ]);

const westBlocks = () =>
  blockSignals('Bkw', [
    {
      main: 'Bkw1',
      distant: 'Vbkw1',
      name: 'Blocksignal Westhafen · Einfahrt',
      position: westLine(L.block, true),
      advance: westLine(L.blockDistant, true),
    },
    {
      main: 'Bkw2',
      distant: 'Vbkw2',
      name: 'Blocksignal Westhafen · Ausfahrt',
      position: westLine(L.block, false),
      advance: westLine(L.exitDistant, false),
    },
  ]);

function newPlatformSignals(n: Network): Signal[] {
  return ([1, -1] as const).flatMap((direction) => {
    const east = direction === 1,
      main = east ? 'P1' : 'Q1';
    const position = platformExitPosition(n, 'g0', direction);
    const box = east ? 'Fo' : 'Fw';
    return [
      signal(
        main,
        `Gleis 1 · Ausfahrt ${east ? 'Ost' : 'West'}`,
        'semaphore',
        position,
        box,
        { arms: 2 },
      ),
      signal(
        east ? 'Sp1o' : 'Sp1w',
        `Gleis 1 · Rangieren ${east ? 'Ost' : 'West'}`,
        'ground',
        back(position, 5),
        box,
        { trainControlledBy: main },
      ),
    ];
  });
}

function platformExitPosition(n: Network, edgeId: string, direction: 1 | -1) {
  const position =
    direction === 1 ? beforeEnd(n, edgeId) : afterStart(n, edgeId);
  return back(position, 10);
}
