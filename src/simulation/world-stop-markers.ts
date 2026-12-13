import { LINE_LAYOUT, eastLine, westLine } from './world-line-layout';
import { platformBoardPosition } from './world-platform-loop';
import type { Network, StopMarker, TrackPosition } from '../shared/types';

const EAST_SHUNT_LIMIT = 100;
const G8_DELIVERY_STOP = 100;

function marker(
  id: string,
  kind: StopMarker['kind'],
  name: string,
  board: boolean,
  position: TrackPosition,
): StopMarker {
  return { id, kind, name, board, position, platform: false };
}

function edgeLength(network: Network, edgeId: string) {
  return network.edges[edgeId].geometry.length;
}

function platformBoards(network: Network): StopMarker[] {
  return [
    ['g0', 1],
    ['g1', 2],
  ].flatMap(([edge, number]) =>
    ([1, -1] as const).map((direction) => ({
      ...marker(
        `H-Gl${number}-${direction === 1 ? 'O' : 'W'}`,
        'stop',
        `Halttafel Bahnsteig Gleis ${number} · Richtung ${direction === 1 ? 'Ost' : 'West'}`,
        true,
        platformBoardPosition(network, String(edge), direction),
      ),
      platform: true,
    })),
  );
}

function westboundHarpStop(network: Network, edgeId: string) {
  return edgeId === 'g4' ? G8_DELIVERY_STOP : edgeLength(network, edgeId) - 150;
}

function harpTrackStops(
  network: Network,
  edgeId: string,
  n: number,
): StopMarker[] {
  return [
    marker(
      `H-Gl${n}-O`,
      'stop',
      `Haltepunkt Gleis ${n} · Richtung Ost`,
      false,
      {
        edgeId,
        distance: 150,
        direction: 1,
      },
    ),
    marker(
      `H-Gl${n}-W`,
      'stop',
      `Haltepunkt Gleis ${n} · Richtung West`,
      false,
      {
        edgeId,
        distance: westboundHarpStop(network, edgeId),
        direction: -1,
      },
    ),
  ];
}

function harpStops(network: Network): StopMarker[] {
  return [
    ...harpTrackStops(network, 'g2', 3),
    ...harpTrackStops(network, 'g3', 4),
    ...harpTrackStops(network, 'g4', 5),
  ];
}

function lineLimits(network: Network): StopMarker[] {
  return [
    marker('H-Strecke-W', 'stop', 'Streckengrenze Westhafen', false, {
      edgeId: 'lead',
      distance: edgeLength(network, 'lead') - 10,
      direction: 1,
    }),
    marker('H-Strecke-O', 'stop', 'Streckengrenze Lindenau', false, {
      edgeId: 'approachEast',
      distance: edgeLength(network, 'approachEast') - 10,
      direction: 1,
    }),
    ...shuntLimits(),
  ];
}

function shuntLimits(): StopMarker[] {
  return [
    {
      ...marker(
        'Ra-W',
        'shuntLimit',
        'Rangierhalttafel West',
        true,
        westLine(LINE_LAYOUT.shuntLimit, false),
      ),
      interlockingId: 'Fw',
      pullOutSignal: 'SpW',
    },
    {
      ...marker(
        'Ra-O',
        'shuntLimit',
        'Rangierhalttafel Ost',
        true,
        eastLine(EAST_SHUNT_LIMIT, false),
      ),
      interlockingId: 'Fo',
      pullOutSignal: 'SpO',
    },
  ];
}

export function bufferStop(
  network: Network,
  id: string,
  name: string,
): StopMarker {
  const edge = network.edges[id],
    deadEnd = Object.values(network.edges).some(
      (e) => e.id !== id && (e.from === edge.to || e.to === edge.to),
    )
      ? edge.from
      : edge.to;
  const toEnd = deadEnd === edge.to;
  return marker(`Sh-${id}`, 'bufferStop', name, true, {
    edgeId: id,
    distance: toEnd ? edgeLength(network, id) - 10 : 10,
    direction: toEnd ? 1 : -1,
  });
}

export function buildStopMarkers(network: Network): StopMarker[] {
  return [
    ...platformBoards(network),
    ...harpStops(network),
    ...lineLimits(network),
    bufferStop(network, 'shed', 'Prellbock Lokschuppen'),
    bufferStop(network, 'standby', 'Prellbock Bw-Abstellgleis'),
    bufferStop(network, 'shedTwo', 'Prellbock Lokschuppen Gleis 2'),
    marker('H-Bw4', 'stop', 'Rauchkammerplatz Süd', false, {
      edgeId: 'smokebox',
      distance: edgeLength(network, 'smokebox') - 2,
      direction: 1,
    }),
    bufferStop(network, 'coal', 'Prellbock Kohlenanlieferung'),
    bufferStop(network, 'saw', 'Prellbock Schnittholzgleis'),
    bufferStop(network, 'sawLogs', 'Prellbock Rundholzgleis'),
    bufferStop(network, 'mine', 'Prellbock Schotterwerk'),
    bufferStop(network, 'mineSiding', 'Prellbock Schotterwerk Abstellgleis'),
    bufferStop(network, 'goodsShed', 'Prellbock Güterschuppen'),
  ];
}
