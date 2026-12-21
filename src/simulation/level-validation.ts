import { reachablePlatforms, markerFits, reachesExit } from './train-goals';
import { planningTrain } from './network-schedule';
import type { LevelData } from '../levels/catalog';
import type { Network, GameState } from '../shared/types';
import { checkDuties } from './validate-duties';
import { jobRoute, lineEnds, resolveStop } from './line-plan';
import { scheduledPlatform } from './run-intent';
import { portalById, exitGoal } from './portals';
import { portalStart } from './station-routes';
import { fitsStationTrack } from './station-limits';
import { routeTo, consistLength } from './track';
import { checkStationLinks } from './district-gate';
import { checkIndustryPlan } from './industry-plan';
import { serviceEntry, serviceExit } from './service-portals';
import type { Duty } from './level-services';

function unique(items: string[], label: string) {
  const ids = new Set<string>();
  for (const id of items) {
    if (!id || ids.has(id))
      throw Error('Fehlende oder doppelte Kennung: ' + label + ' ' + id);
    ids.add(id);
  }
}
function checkEquipment(level: LevelData, n: Network) {
  const boxes = n.interlockings.map((b) => b.id);
  unique(boxes, 'Stellwerk');
  unique(
    n.signals.map((s) => s.id),
    'Signal',
  );
  unique(
    n.switches.map((w) => w.id),
    'Weiche',
  );
  for (const id of [
    ...level.camera.boxes,
    ...n.signals.map((s) => s.interlockingId),
    ...n.lines.map((l) => l.interlockingId),
  ])
    if (id && !boxes.includes(id)) throw Error('Unbekanntes Stellwerk ' + id);
  for (const box of n.interlockings)
    for (const id of box.switchIds)
      if (!n.switches.some((w) => w.id === id))
        throw Error('Unbekannte Weiche ' + id);
  for (const { position: p, id } of [...n.stopMarkers, ...n.signals]) {
    if (!(
      p.distance >= 0 && p.distance <= n.edges[p.edgeId]?.geometry.length + 1e-5
    ))
      throw Error('Ungültige Position ' + id);
  }
}
function checkAccess(level: LevelData, n: Network) {
  const found = new Set<string>();
  const nodes = new Set(n.portals.map((p) => n.edges[p.position.edgeId].from));
  let count = -1;
  while (count !== nodes.size) {
    count = nodes.size;
    for (const edge of Object.values(n.edges))
      if (nodes.has(edge.from) || nodes.has(edge.to)) {
        nodes.add(edge.from);
        nodes.add(edge.to);
        found.add(edge.id);
      }
  }
  for (const id of [
    ...level.station.trackIds,
    ...level.station.freightTrackIds,
    ...Object.keys(level.loading),
    ...n.stopMarkers.filter((m) => m.platform).map((m) => m.position.edgeId),
  ])
    if (!found.has(id)) throw Error('Unerreichbares Gleis ' + id);
}
function checkPath(
  level: LevelData,
  s: GameState,
  stop: Extract<Duty, { kind: 'stop' }>,
  length: number,
) {
  const n = s.network;
  for (const direction of ['west', 'east'] as const) {
    const path = stopPath(level, n, stop, direction);
    const goal = scheduledPlatform(n, path);
    const start = portalStart(portalById(n, path.entry));
    const end = exitGoal(n, portalById(n, path.exit));
    const inbound = routeTo(n, start, goal.edgeId, goal.distance, true);
    if (
      inbound?.legs.at(-1)?.direction !== goal.direction ||
      !routeTo(n, goal, end.edgeId, end.distance, true)
    )
      throw Error('Kein Fahrweg für ' + path.track);
    if (
      !fitsStationTrack(
        n,
        goal.edgeId,
        goal.distance,
        goal.distance - goal.direction * length,
      )
    )
      throw Error('Zug zu lang für ' + goal.edgeId);
  }
}
export function checkLevelPlan(level: LevelData, s: GameState) {
  const n = s.network;
  checkStationLinks(n);
  checkIndustryPlan(level, n);
  checkEquipment(level, n);
  checkAccess(level, n);
  unique(
    level.stock.trains.map((c) => c.id),
    'Zugverband',
  );
  checkDuties(level, s);
  checkPaths(level, s);
}

function checkPaths(level: LevelData, s: GameState) {
  for (const job of level.duties) {
    if (job.kind === 'dispatch') checkDispatch(level, s, job);
    if (job.kind !== 'stop') continue;
    const id = job.line?.consist ?? level.stock.lines[job.service]?.consistId;
    const train = s.consists.find((c) => c.id === id);
    if (!train && job.line) throw Error('Fehlender Zug für ' + job.line.id);
    const route = jobRoute(level, job);
    if (!route || !('interval' in route))
      throw Error('Fehlender Zuglauf ' + job.service);
    const plan = train
      ? { draft: s, train }
      : planningTrain(s, route, job.service, level.id, level);
    checkPath(level, s, job, consistLength(plan.draft, plan.train));
  }
}

function stopPath(
  level: LevelData,
  n: Network,
  stop: Extract<Duty, { kind: 'stop' }>,
  direction: 'west' | 'east',
) {
  const named = resolveStop(level, stop);
  return named
    ? lineEnds(level, named, direction)
    : {
        entry: serviceEntry(n, stop.service, direction).id,
        exit: serviceExit(n, stop.service, direction).id,
        track: stop[direction],
      };
}

function checkDispatch(
  level: LevelData,
  s: GameState,
  job: Extract<Duty, { kind: 'dispatch' }>,
) {
  const route = level.timetable[job.service]!;
  const { draft, train } = planningTrain(
    s,
    route,
    job.service,
    level.id,
    level,
  );
  const halt = (level.stock.lines[job.service]?.dwell ?? 0) > 0;
  for (const direction of ['west', 'east'] as const) {
    const from = portalStart(serviceEntry(s.network, job.service, direction));
    const exit = serviceExit(s.network, job.service, direction).position;
    const valid = halt
      ? reachablePlatforms(s.network, from, exit).some((m) =>
          markerFits(draft, train, m.position),
        )
      : reachesExit(s.network, from, exit);
    if (!valid)
      throw Error('Kein Fahrweg für ' + job.service + ' · ' + direction);
  }
}
