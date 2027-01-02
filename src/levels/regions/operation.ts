import type { StationOperation } from './definition';
import type { GameState } from '../../shared/types';
import { levelData } from '../catalog';

export function operation(s: GameState) {
  if (!s.region || !s.levelId) return;
  return levelData(s.levelId).regional;
}
export function mixedService(s: GameState) {
  const service = operation(s)?.service;
  return service?.kind === 'scheduled' ? service.platforms.mixed : undefined;
}
export function scheduledPlatforms(s: GameState) {
  const service = operation(s)?.service;
  if (service?.kind !== 'scheduled')
    throw Error('Keine Bahnsteigzuordnung für ' + s.levelId);
  return service.platforms;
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
    service.kind === 'scheduled' &&
    service.platforms.mixed &&
    !s.consists.some((c) => c.id === service.platforms.mixed!.consist)
  )
    throw Error('Fehlende Garnitur · ' + service.platforms.mixed.consist);
  if (service.kind === 'scheduled') checkPlatforms(service.platforms, edge);
}
function checkPlatforms(
  plan: import('./definition').PlatformPlan,
  edge: (id: string) => void,
) {
  const { through, origin, loops, terminal, byConsist } = plan;
  for (const track of Object.values(through)) edge(track);
  if (origin) edge(origin.track);
  if (terminal) edge(terminal);
  for (const [id, siding] of Object.entries(plan.sidings ?? {})) {
    edge(siding.edgeId);
    if ('edgeId' in siding.locomotive) edge(siding.locomotive.edgeId);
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
