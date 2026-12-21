import type { LessonAction } from '../../levels/tutorial';
import { freightPlan } from '../../simulation/level-freight';
import { lessonEngine, lessonPlan } from './steps';
import type { GameState } from '../../shared/types';
export { rampTarget } from '../../levels/kleinwalde/tutorial';

type Loading = Extract<LessonAction, { kind: 'loading' }>;
function targets(plan: ReturnType<typeof lessonPlan>) {
  return plan.chapters
    .flatMap((c) => c.steps)
    .filter((a): a is Loading => a.kind === 'loading');
}
export function coalTarget(s: GameState) {
  return loadingTarget(
    s,
    targets(lessonPlan(s)).find((a) => a.offsetByWagon === 'Kohle')!,
  );
}
export function loadingTarget(s: GameState, a: Loading) {
  const edgeId = a.edge;
  if (!a.offsetByWagon) return { edgeId, distance: a.distance };
  const shipment = freightPlan(s).initial.find(
    (o) => o.commodity === a.offsetByWagon && 'wagons' in o,
  );
  if (!shipment || !('wagons' in shipment))
    throw Error('Ladewagen im Lehrgang fehlt.');
  const offset =
    s.vehicles[lessonEngine(s)].length + s.vehicles[shipment.wagons[0]].length;
  return {
    edgeId,
    distance: s.network.edges[edgeId].geometry.length + a.distance - offset,
  };
}
