import { operatingRegion } from '../../levels/regions';
import { districtScene, type MapScene } from './map-scene';
import { lineId } from '../../levels/network/station-graph';
import type { GameState } from '../../shared/types';
import type { OverviewLine, OverviewTrain } from './line-overview-view';
import { placeName, regionalJourneys, type Journey } from './regional-journeys';

function corridor(trip: Journey, scene: MapScene): OverviewLine {
  return {
    id: lineId(trip.from, trip.to),
    origin: trip.from,
    neighbourId: trip.to,
    name: placeName(trip.to),
    side: 'east',
    sections:
      scene.lines.find((l) => l.id === lineId(trip.from, trip.to))?.sections ??
      1,
    load: '',
    trains: [],
    offers: [],
  };
}

function sectionStatus(t: Journey, scene: MapScene) {
  const line = scene.lines.find((l) => l.id === lineId(t.from, t.to));
  if (!line?.sections || t.waiting || t.status.includes('Abschnitt'))
    return t.status;
  const section = Math.min(
    line.sections,
    1 + Math.floor(t.fraction * line.sections),
  );
  return (
    t.status +
    ' · Abschnitt ' +
    section +
    '/' +
    line.sections +
    ' · ' +
    line.kilometers +
    ' km'
  );
}

function marker(
  trip: Journey,
  forward: boolean,
  scene: MapScene,
): OverviewTrain {
  const { vehicles, manifest, label, category, waiting } = trip;
  const status = sectionStatus(trip, scene);
  const route = trip.route ?? [trip.from, trip.to].map(placeName).join(' → ');
  return {
    consistId: trip.id,
    label,
    category,
    status,
    waiting,
    route,
    manifest,
    direction: forward ? 'outbound' : 'inbound',
    fromHome: forward ? trip.fraction : 1 - trip.fraction,
    vehicles: null,
    units: vehicles,
    deliveries: [],
  };
}

export function addRegionalLines(s: GameState, lines: OverviewLine[]) {
  if (!s.linked && !s.region) return lines;
  const scene = districtScene(operatingRegion(s));
  return journeyLines(scene, regionalJourneys(s), lines, s.levelId);
}

export function journeyLines(
  scene: MapScene,
  journeys: Journey[],
  lines: OverviewLine[] = [],
  home?: string,
) {
  const routes = new Map(lines.map((l) => [lineId(home!, l.neighbourId), l]));
  for (const trip of journeys) {
    const id = lineId(trip.from, trip.to);
    const line = routes.get(id) ?? corridor(trip, scene);
    const forward = (line.origin ?? home) === trip.from;
    const train = marker(trip, forward, scene);
    if (
      line.trains.some(
        (t) =>
          t.label === train.label &&
          t.direction === train.direction &&
          /\d/.test(t.label),
      )
    )
      continue;
    line.trains.push(train);
    routes.set(id, line);
  }
  return [...routes.values()];
}
