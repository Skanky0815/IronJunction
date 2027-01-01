import type { GameState, LineBlockState, LineTrain } from '../../shared/types';
import { portalOfLine, portalPoint } from '../../simulation/portals';
import { portalNeighbour } from '../../simulation/line-run';
import {
  neighbourLoad,
  neighbourOf,
  trainName,
} from '../../simulation/neighbours';
import { sectionCount } from '../../simulation/virtual-line';
import { linePosition } from '../../simulation/line-position';
import { addRegionalLines } from './regional-lines';
import {
  categoryName,
  deliveries,
  knownVehicles,
  onwardDestination,
  trainTitle,
  vehicleCards,
  type VehicleCard,
} from './line-train';

export type OverviewTrain = {
  consistId: string;
  label: string;
  category: string;
  direction: LineTrain['direction'];
  route: string;
  status: string;
  waiting: boolean;
  fromHome: number;
  vehicles: VehicleCard[] | null;
  deliveries: string[];
  units?: import('../../shared/types').Vehicle[];
  manifest?: {
    engine?: string;
    wagons: import('../../shared/district-freight').DistrictWagon[];
  };
};

export type OverviewLine = {
  origin?: string;
  id: string;
  neighbourId: string;
  name: string;
  side: 'west' | 'east';
  sections: number;
  load: string;
  trains: OverviewTrain[];
  offers: OverviewTrain[];
};

function routeText(
  home: string,
  direction: LineTrain['direction'],
  neighbour: string,
  onward: string | null,
) {
  if (direction === 'outbound') return `${home} → ${neighbour}`;
  const via = onward && onward !== home ? ` → ${onward}` : '';
  return `${neighbour} → ${home}${via}`;
}

function describe(
  s: GameState,
  line: LineBlockState,
  consistId: string,
  direction: LineTrain['direction'],
) {
  const c = s.consists.find((x) => x.id === consistId);
  const vehicles = knownVehicles(s, c);
  const neighbour = neighbourOf(s.network, line.id).name;
  const inbound = direction === 'inbound';
  return {
    consistId,
    label: trainTitle(c, trainName(s, consistId)),
    category: categoryName(c),
    direction,
    route: routeText(
      s.network.stations?.[0]?.name ?? 'Bahnhof',
      direction,
      neighbour,
      onwardDestination(vehicles, neighbour),
    ),
    vehicles: vehicles && vehicleCards(s, vehicles, inbound),
    deliveries: vehicles && inbound ? deliveries(s, vehicles) : [],
  };
}

function overviewTrain(
  s: GameState,
  line: LineBlockState,
  t: LineTrain,
): OverviewTrain {
  return {
    ...describe(s, line, t.consistId, t.direction),
    ...linePosition(s, line, t),
  };
}

function offerTrain(
  s: GameState,
  line: LineBlockState,
  offer: LineBlockState['offers'][number],
): OverviewTrain {
  const status = offer.granted
    ? 'Zustimmung erteilt, wartet auf freie Strecke'
    : 'angeboten, wartet auf deine Zustimmung';
  return {
    ...describe(s, line, offer.consistId, 'inbound'),
    status: `noch nicht abgefahren: ${status}`,
    waiting: true,
    fromHome: 1,
  };
}

function sideOf(s: GameState, line: LineBlockState) {
  const lines = s.lineBlocks.map((l) => ({
    id: l.id,
    x: portalPoint(s.network, portalOfLine(s.network, l.id)).x,
  }));
  const own = lines.find((l) => l.id === line.id)!.x;
  const west = Math.min(...lines.map((l) => l.x));
  return own <= west ? 'west' : 'east';
}

function overviewLine(s: GameState, line: LineBlockState): OverviewLine {
  const n = neighbourOf(s.network, line.id);
  const trains = line.trains
    .map((t) => overviewTrain(s, line, t))
    .sort((a, b) => a.fromHome - b.fromHome);
  return {
    id: line.id,
    neighbourId: portalNeighbour(portalOfLine(s.network, line.id))!,
    name: n.name,
    side: sideOf(s, line),
    sections: sectionCount(s, line.id),
    load: `${neighbourLoad(line, s.time)}/${n.tracks} Gleise belegt`,
    trains,
    offers: line.offers.map((o) => offerTrain(s, line, o)),
  };
}

function virtualLine(s: GameState, line: LineBlockState) {
  return portalNeighbour(portalOfLine(s.network, line.id)) !== null;
}

export function lineOverview(s: GameState): OverviewLine[] {
  const corridors = new Map<string, OverviewLine>();
  for (const block of s.lineBlocks) {
    if (!virtualLine(s, block)) continue;
    const line = overviewLine(s, block);
    const existing = corridors.get(line.neighbourId);
    if (!existing) corridors.set(line.neighbourId, line);
    else {
      existing.trains.push(...line.trains);
      existing.trains.sort((a, b) => a.fromHome - b.fromHome);
      existing.offers.push(...line.offers);
      if (
        s.network.lines.find((l) => l.id === block.id)?.running === 'outbound'
      )
        existing.load = line.load;
    }
  }
  return addRegionalLines(s, [...corridors.values()]);
}
