import type { TrackLine, ServiceId } from '../../shared/types';
export type Neighbour = { name: string; tracks: number; dwell: number };

const stations = {
  oststadt: { name: 'Oststadt', tracks: 3, dwell: 480 },
  grossstadt: { name: 'Großstadt', tracks: 6, dwell: 600 },
} satisfies Record<string, Neighbour>;

export const NEIGHBOURS: Readonly<Record<string, Neighbour>> = stations;
export type NeighbourId =
  keyof typeof stations | import('../catalog').StationKey;
export type VirtualStation = Omit<Neighbour, 'name'> & {
  reserves?: Partial<Record<NeighbourId, readonly Reserve[]>>;
};
export function registerNeighbours(
  levels: readonly import('../catalog').LevelData[],
) {
  for (const level of levels) {
    if (Object.hasOwn(stations, level.id))
      throw Error('Doppelte Gegenstelle ' + level.id);
    Object.defineProperty(stations, level.id, {
      enumerable: true,
      get: () => ({
        name: level.station.name,
        tracks: level.neighbour.tracks,
        dwell: level.neighbour.dwell,
      }),
    });
  }
}

export type Segment = { meters: number; sections: number };
export type Connection = {
  line: TrackLine;
  services?: readonly ServiceId[];
  neighbour: NeighbourId;
  side: 'east' | 'west';
  segment: Segment;
  edge: string;
  direction: 1 | -1;
  entrance?: string;
  arrivals?: string[];
};
export type Reserve = { track: string; key: string; number: number };
export type StationLinks = {
  connections: Connection[];
  portalOrder?: string[];
};
const harbourLine = { meters: 5000, sections: 2 };
const easternLine = { meters: 9000, sections: 3 };
const cityLine = { meters: 5000, sections: 1 };
const freightBraking = { speedKmh: 30, gradientPermille: 0 };

export const falkenriedLinks: StationLinks = {
  connections: [
    {
      line: {
        id: 'east',
        name: 'Strecke Lindenau',
        freightBraking,
        interlockingId: 'Fo',
        homeSignal: 'N',
        edges: ['east', 'approachEast'],
      },
      neighbour: 'lindenau',
      side: 'east',
      segment: easternLine,
      edge: 'approachEast',
      direction: 1,
      entrance: 'Westkopf',
    },
    {
      line: {
        id: 'west',
        name: 'Strecke Westhafen',
        freightBraking,
        interlockingId: 'Fw',
        homeSignal: 'A',
        edges: ['lead'],
      },
      neighbour: 'westhafen',
      side: 'west',
      segment: harbourLine,
      edge: 'lead',
      direction: 1,
      entrance: 'Ostkopf',
    },
  ],
  portalOrder: ['west', 'east'],
};
export const KW_LINE = 'kw-lindenau';
export const kleinwaldeLinks: StationLinks = {
  connections: [
    {
      line: {
        id: KW_LINE,
        name: 'Strecke Lindenau',
        homeSignal: 'A',
        interlockingId: 'Kwf',
        edges: ['line'],
      },
      neighbour: 'lindenau',
      side: 'west',
      segment: { meters: 9000, sections: 3 },
      edge: 'line',
      direction: -1,
      entrance: 'Westkopf',
    },
  ],
};
function directional(
  side: 'west' | 'east',
  [edge, track]: [edge: string, track: string],
  interlockingId: string,
  neighbour: NeighbourId,
  segment: Segment,
  homeSignal?: string,
): Connection {
  const id = side + (homeSignal ? '-in' : '-out');
  const running = homeSignal ? 'inbound' : 'outbound';
  const role = homeSignal ? 'Einfahrgleis' : 'Ausfahrgleis';
  return {
    line: {
      id,
      get name() {
        return 'Strecke ' + NEIGHBOURS[neighbour].name + ' · ' + role;
      },
      interlockingId,
      running,
      track,
      edges: [edge],
      ...(homeSignal ? { homeSignal } : {}),
    },
    neighbour,
    side,
    segment,
    edge,
    direction: 1,
  };
}
export const westhafenLinks: StationLinks = {
  connections: [
    directional('west', ['p2w', 'P2'], 'Aw', 'grossstadt', cityLine, 'A'),
    directional('west', ['p1w', 'P1'], 'Aw', 'grossstadt', cityLine),
    directional('east', ['p1e', 'P1'], 'Ao', 'rosenburg', harbourLine, 'B'),
    directional('east', ['p2e', 'P2'], 'Ao', 'rosenburg', harbourLine),
    {
      line: {
        id: 'branch',
        name: 'Nebenstrecke Falkenried',
        homeSignal: 'C',
        interlockingId: 'Ao',
        edges: ['p5e'],
        freightBraking,
      },
      side: 'east',
      neighbour: 'falkenried',
      edge: 'p5e',
      direction: 1,
      segment: harbourLine,
      services: ['passenger', 'goods', 'freight'],
      arrivals: ['g1', 'g2', 'g3', 'g4'],
    },
  ],
};
