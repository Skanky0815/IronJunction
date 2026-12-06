import type { FreightTraffic, Network } from '../shared/types';
import { serviceEntry, serviceExit } from './service-portals';
import { cachedMoves } from './station-moves';
import { movesAlong, portalStart, type Move, type Leg } from './station-routes';
import { exitGoal } from './portals';
import { stationOf, stationHalt } from './station-arrival';
import { pwTurnStop, pwHeadSignal, type PwRoute } from './freight-pw-route';
import { clearBeyondSignal, homeStop } from './station-stops';

type Context = Pick<FreightTraffic, 'stationId' | 'stop' | 'pwTurnTracks'>;

function context(network: Network, f?: Context) {
  const station = stationOf(network, f?.stationId);
  const runAround = station.trackIds.filter(
    (edge) => !station.freightTrackIds.includes(edge),
  );
  const tracks = runAround.length >= 2 ? runAround : station.trackIds;
  return {
    stationId: station.id,
    stop: f?.stop ?? stationHalt(network, station.freightTrackIds[0], -1),
    pwTurnTracks: f?.pwTurnTracks ?? {
      holding: tracks.at(-1)!,
      bypass: tracks[0],
    },
  };
}

function head(network: Network, f: PwRoute, end: 'west' | 'east', length = 20) {
  return clearBeyondSignal(network, pwHeadSignal(network, f, end), length);
}

function pwLegs(network: Network, f: PwRoute): Leg[] {
  return [
    { stop: head(network, f, 'west'), stand: true },
    { stop: pwTurnStop(network, f, 'bypass'), stand: true },
    { stop: head(network, f, 'east'), stand: true },
    { stop: pwTurnStop(network, f, 'holding', 'west'), stand: true },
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
    const entry = serviceEntry(network, 'freight', 'west');
    const exit = serviceExit(network, 'freight', 'east');
    const legs: Leg[] = [
      { stop: homeStop(network, entry), stand: true },
      { stop: f.stop, stand: true },
      { stop: head(network, f, 'west', 40), stand: true },
      { stop: pwTurnStop(network, f, 'holding'), stand: true },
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
      const entry = serviceEntry(network, 'freight', 'west');
      const exit = serviceExit(network, 'freight', 'east');
      const legs: Leg[] = [
        { stop: pwTurnStop(network, f, 'holding'), stand: true },
        ...pwLegs(network, f),
        { stop: head(network, f, 'east', 40), stand: true },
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
