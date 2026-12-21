import {
  freightInboundDirection,
  freightOutboundDirection,
} from './freight-direction';
import type { FreightTraffic, Network } from '../shared/types';
import { serviceEntry, serviceExit } from './service-portals';
import { cachedMoves } from './station-moves';
import { movesAlong, portalStart, type Move, type Leg } from './station-routes';
import { exitGoal } from './portals';
import { stationOf, stationHalt } from './station-arrival';
import { pwTurnStop } from './freight-pw-route';
import { pullOutStop } from './pull-out-goals';
import { homeStop } from './station-stops';

type Context = Pick<
  FreightTraffic,
  'stationId' | 'stop' | 'pwTurnTracks' | 'collectionOrigin'
>;

function context(network: Network, f?: Context) {
  const station = stationOf(network, f?.stationId);
  const runAround = station.trackIds.filter(
    (edge) => !station.freightTrackIds.includes(edge),
  );
  const tracks = runAround.length >= 2 ? runAround : station.trackIds;
  return {
    stationId: station.id,
    inbound: freightInboundDirection(network, f?.collectionOrigin),
    outbound: freightOutboundDirection(network, f?.collectionOrigin),
    stop:
      f?.stop ??
      stationHalt(
        network,
        station.freightTrackIds[0],
        freightInboundDirection(network, f?.collectionOrigin) === 'east'
          ? 1
          : -1,
      ),
    pwTurnTracks: f?.pwTurnTracks ?? {
      holding: tracks.at(-1)!,
      bypass: tracks[0],
    },
  };
}

function head(network: Network, end: 'west' | 'east', length = 20) {
  return pullOutStop(network, end, length);
}

function pwLegs(network: Network, f: ReturnType<typeof context>): Leg[] {
  return [
    { stop: head(network, f.inbound), stand: true },
    { stop: pwTurnStop(network, f, 'bypass', f.outbound), stand: true },
    { stop: head(network, f.outbound), stand: true },
    { stop: pwTurnStop(network, f, 'holding', f.inbound), stand: true },
  ];
}

function held(moves: Move[], from: number, holding: string) {
  return moves.map((move, index) =>
    index >= from && index < from + 3
      ? { ...move, stand: [...new Set([...move.stand, holding])] }
      : move,
  );
}

export function freightInboundMoves(network: Network, selected?: Context) {
  const f = context(network, selected);
  return cachedMoves(network, `freight:inbound:${JSON.stringify(f)}`, () => {
    const entry = serviceEntry(network, 'freight', f.inbound);
    const exit = serviceExit(network, 'freight', f.outbound);
    const legs: Leg[] = [
      { stop: homeStop(network, entry), stand: true },
      { stop: f.stop, stand: true },
      { stop: head(network, f.inbound, 40), stand: true },
      { stop: pwTurnStop(network, f, 'holding', f.outbound), stand: true },
      ...pwLegs(network, f),
      { stop: exitGoal(network, exit), stand: false },
    ];
    return held(
      movesAlong(network, portalStart(entry), legs),
      4,
      f.pwTurnTracks.holding,
    );
  });
}

export function freightCollectMoves(
  network: Network,
  track: string,
  selected?: Context,
) {
  const f = context(network, selected);
  return cachedMoves(
    network,
    `freight:collect:${track}:${JSON.stringify(f)}`,
    () => {
      const entry = serviceEntry(network, 'freight', f.inbound);
      const exit = serviceExit(network, 'freight', f.outbound);
      const legs: Leg[] = [
        { stop: pwTurnStop(network, f, 'holding', f.outbound), stand: true },
        ...pwLegs(network, f),
        { stop: head(network, f.outbound, 40), stand: true },
        { stop: stationHalt(network, track, -1), stand: true },
        { stop: exitGoal(network, exit), stand: false },
      ];
      return held(
        movesAlong(network, portalStart(entry), legs),
        1,
        f.pwTurnTracks.holding,
      );
    },
  );
}
