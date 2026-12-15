import { expect, it } from 'vitest';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { createWorld } from '../../src/simulation/world';
import {
  localPullOutAt,
  localPullOutSpans,
  stationTrackSpans,
} from '../../src/simulation/operating-track-spans';
import { routeAction, routeCommands } from '../../src/ui/shunting/route-pick';

it('markiert beide Enden des Bahnhofs und nur die beiden Bahnhofsgleise', () => {
  const { network } = kleinwalde();
  const [west, east] = localPullOutSpans(network);
  expect([west.edgeId, east.edgeId]).toEqual(['line', 'head']);
  expect(west.low).toBe(
    network.stopMarkers.find((m) => m.id === 'Ra-Kw')!.position.distance,
  );
  expect(east.high).toBe(
    network.stopMarkers.find((m) => m.id === 'Sh-head')!.position.distance,
  );
  expect(localPullOutAt(network, 'line', west.low - 1)).toBe(false);
  expect(localPullOutAt(network, 'head', east.high + 1)).toBe(false);
  expect(stationTrackSpans(network).map((span) => span.edgeId)).toEqual([
    'platform',
    'loop',
  ]);
});

it('markiert in Falkenried die fünf Bahnhofsgleise ohne zusätzliche lokale Ausziehbereiche', () => {
  const { network } = createWorld();
  expect(localPullOutSpans(network)).toEqual([]);
  expect(stationTrackSpans(network).map((span) => span.edgeId)).toEqual([
    'g0',
    'g1',
    'g2',
    'g3',
    'g4',
  ]);
});

it('kündigt ein Ausziehgleis in Kleinwalde an und behält den gewählten Haltepunkt bei', () => {
  const state = kleinwalde();
  const train = state.consists[0];
  const zone = localPullOutSpans(state.network)[1];
  const distance = (zone.low + zone.high) / 2;
  const pick = { kind: 'track', edgeId: 'head', distance } as const;

  expect(routeAction(state, train.id, pick)?.kind).toBe('drive');
  train.movementMode = 'shunt';
  expect(routeAction(state, train.id, pick)?.title).toBe(
    'Ins Ausziehgleis fahren',
  );
  expect(routeCommands(state, train.id, pick)).toEqual([
    { type: 'driveTo', consistId: train.id, edgeId: 'head', distance },
  ]);
});
