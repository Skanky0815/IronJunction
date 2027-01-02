import type { StationOperation } from './definition';
import type { GameState } from '../../shared/types';
import { levelData } from '../catalog';

export function operation(s: GameState) {
  if (!s.region || !s.levelId) return;
  return levelData(s.levelId).regional;
}
export function scheduledPlatforms(s: GameState) {
  const service = operation(s)?.service;
  if (service?.kind !== 'scheduled')
    throw Error('Keine Bahnsteigzuordnung für ' + s.levelId);
  return service.platforms;
}
export function manualService(s: GameState) {
  const service = operation(s)?.service;
  return service?.kind === 'manual' ? service : undefined;
}

export function checkStationOperation(
  s: GameState,
  { service, receiving }: StationOperation,
) {
  const edge = (id: string) => {
    const track = s.network.edges[id];
    if (!track) throw Error('Fehlendes Betriebsgleis · ' + id);
    return track;
  };
  if (receiving) {
    for (const id of receiving.tracks) edge(id);
    if (
      !receiving.preferred.length ||
      receiving.preferred.some((id) => !receiving.tracks.includes(id))
    )
      throw Error('Ungültige Einfahrgruppe · ' + s.levelId);
    if (edge(receiving.home.edgeId).geometry.length < receiving.home.distance)
      throw Error('Fehlender Lokstand · ' + s.levelId);
  }
  if (
    service.kind === 'manual' &&
    !s.consists.some((c) => c.id === service.consist)
  )
    throw Error('Fehlende Garnitur · ' + service.consist);
  if (service.kind === 'scheduled') checkPlatforms(service.platforms, edge);
}
function checkPlatforms(
  plan: import('./definition').PlatformPlan,
  edge: (id: string) => void,
) {
  const { through, origin, loops, terminal, byConsist } = plan;
  for (const track of Object.values(through)) edge(track);
  if (origin) edge(origin.track);
  for (const point of plan.depotRoute?.via ?? []) edge(point.edgeId);
  if (terminal) edge(terminal);
  for (const [id, siding] of Object.entries(plan.sidings ?? {})) {
    edge(siding.edgeId);
    if ('edgeId' in siding.locomotive) edge(siding.locomotive.edgeId);
    if (!plan.depotRoute?.via.length)
      throw Error('Fehlender Lokweg zur Abstellung');
    const platform = byConsist?.[id] ?? terminal;
    if (!origin || !platform || !loops?.[platform])
      throw Error('Kein Umlauf für Abstellung ' + siding.edgeId);
  }
  for (const track of Object.values(byConsist ?? {})) edge(track);
  for (const [id, path] of Object.entries(loops ?? {})) {
    edge(id);
    edge(path.head[0]);
    edge(path.via);
    edge(path.neck[0]);
  }
}
