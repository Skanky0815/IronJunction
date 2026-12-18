import type { GameState, LineBlockState, LineTrain } from '../../shared/types';
import { portalOfLine, portalPoint } from '../../simulation/portals';
import { portalNeighbour } from '../../simulation/line-run';
import {
  neighbourLoad,
  neighbourOf,
  trainName,
} from '../../simulation/neighbours';
import {
  headSection,
  sectionCount,
  virtualLength,
} from '../../simulation/virtual-line';
import {
  categoryName,
  deliveries,
  knownVehicles,
  onwardDestination,
  trainTitle,
  vehicleCards,
  type VehicleCard,
} from './line-train';

const STANDING = 0.05;
const SIGNAL_REACH = 1;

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
};

export type OverviewLine = {
  id: string;
  neighbourId: string;
  name: string;
  side: 'west' | 'east';
  sections: number;
  load: string;
  trains: OverviewTrain[];
  offers: OverviewTrain[];
};

function shownSection(s: GameState, line: LineBlockState, t: LineTrain) {
  const count = sectionCount(s, line.id);
  const k = Math.min(count, Math.max(0, headSection(s, line.id, t)) + 1);
  return t.direction === 'inbound' ? k : count - k + 1;
}

function lineStatus(s: GameState, line: LineBlockState, t: LineTrain) {
  const count = sectionCount(s, line.id);
  const shown = shownSection(s, line, t);
  const atEnd = t.position >= virtualLength(s, line.id) - SIGNAL_REACH;
  if (t.speed > STANDING || t.position < SIGNAL_REACH)
    return { waiting: false, status: `fährt in Abschnitt ${shown}/${count}` };
  if (t.direction === 'inbound' && atEnd)
    return {
      waiting: true,
      status: `wartet am Einfahrsignal ${s.network.stations?.[0]?.name ?? 'Bahnhof'}`,
    };
  return {
    waiting: true,
    status: `wartet am Blocksignal in Abschnitt ${shown}/${count}`,
  };
}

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

function distanceFromHome(s: GameState, line: LineBlockState, t: LineTrain) {
  const length = virtualLength(s, line.id);
  const head = Math.min(length, Math.max(0, t.position));
  return t.direction === 'inbound' ? 1 - head / length : head / length;
}

function overviewTrain(
  s: GameState,
  line: LineBlockState,
  t: LineTrain,
): OverviewTrain {
  return {
    ...describe(s, line, t.consistId, t.direction),
    ...lineStatus(s, line, t),
    fromHome: distanceFromHome(s, line, t),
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
  return [...corridors.values()];
}
