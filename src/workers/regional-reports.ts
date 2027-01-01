import { regionalPassengers } from '../simulation/regional-passengers';
import type { GameState, LineBlockState, LineTrain } from '../shared/types';
import type { RegionalReport } from '../shared/linked-types';
import type { FreightRegion } from '../simulation/regional-freight';
import type { ForestRegion } from '../simulation/regional-forest';
import type { ExpressRegion } from '../simulation/regional-express';
import { trainLabel } from '../simulation/train-numbers';
import { trainCategories } from '../simulation/train-categories';
import { trainName } from '../simulation/neighbours';
import { linePosition } from '../simulation/line-position';
import { portalOfLine } from '../simulation/portals';
import { portalNeighbour } from '../simulation/line-run';
import { FIXED_DT } from '../simulation/engine';

function report(
  s: GameState,
  line: LineBlockState,
  t: LineTrain,
  other: string,
): RegionalReport {
  const c = s.consists.find((x) => x.id === t.consistId);
  const position = linePosition(s, line, t);
  const out = t.direction === 'outbound';
  const home = s.levelId!;
  return {
    id: home + '/' + t.consistId,
    from: out ? home : other,
    to: out ? other : home,
    fraction: out ? position.fromHome : 1 - position.fromHome,
    label: trainLabel(c?.train) || trainName(s, t.consistId),
    category: c?.train
      ? trainCategories[c.train.category].name
      : 'ohne Zugnummer',
    waiting: position.waiting,
    status: position.status,
    vehicles: c?.vehicleIds.map((id) => s.vehicles[id]) ?? [],
  };
}

function station(s: GameState) {
  return s.lineBlocks.flatMap((line) => {
    const other = portalNeighbour(portalOfLine(s.network, line.id));
    return other ? line.trains.map((t) => report(s, line, t, other)) : [];
  });
}

function crossing(r: FreightRegion): RegionalReport[] {
  const trip = r.transfers.at(-1);
  if (!trip || trip.phase !== 'departed') return [];
  const { train, vehicles, seconds } = trip.train;
  const left = (trip.arrivesAt! - r.home.tick) * FIXED_DT;
  return [
    {
      id: trip.id,
      from: trip.from,
      to: trip.to,
      vehicles,
      fraction: 1 - Math.max(0, Math.min(1, left / seconds)),
      label: trainLabel(train),
      category: trainCategories[train.category].name,
      status: left > 0 ? 'auf der Strecke' : 'wartet auf Einfahrt',
      waiting: left <= 0,
    },
  ];
}

export function regionalSnapshot(
  s: GameState,
  freight?: FreightRegion,
  forest?: ForestRegion,
  express?: ExpressRegion,
) {
  if (!s.linked || !(freight || forest || express)) return s;
  const others = [
    freight?.port.state,
    forest?.a.state,
    forest?.b.state,
    forest?.valley?.w,
    forest?.valley?.f,
    express?.target.state,
  ];
  const reports = others.flatMap((other) =>
    other && other !== s ? station(other) : [],
  );
  if (freight) reports.push(...crossing(freight));
  if (freight) reports.push(...regionalPassengers(s));
  return { ...s, linked: { ...s.linked, reports } };
}
