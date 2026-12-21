import type { GameState } from '../shared/types';
import { expressTrain } from '../simulation/express-goods';
import { freightPlan } from '../simulation/level-freight';
import { shape } from './save-shape';

const template = {
  vehicleId: '',
  day: 0,
  phase: '',
  detachedVisit: 0,
  missed: false,
};
const PHASES = ['announced', 'aboard', 'detached', 'returning'];

export function expressGoodsTrail(s: GameState, ids: string[]) {
  return ids.at(-1) === freightPlan(s).express?.wagon.id &&
    ['aboard', 'returning'].includes(s.expressGoods?.phase ?? '')
    ? ids.slice(0, -1)
    : ids;
}

export function validateExpressGoods(s: GameState) {
  const g = s.expressGoods;
  if (g === undefined) return;
  const placed = s.consists.some((c) => c.vehicleIds.includes(g.vehicleId));
  if (
    !shape(g, template) ||
    g.vehicleId !== freightPlan(s).express?.wagon.id ||
    !PHASES.includes(g.phase) ||
    !Number.isInteger(g.day) ||
    !Number.isInteger(g.detachedVisit) ||
    g.detachedVisit < 0 ||
    !expressTrain(s) ||
    (['aboard', 'returning'].includes(g.phase) &&
      !s.consists.some(
        (c) =>
          c.id === expressTrain(s)?.consistId &&
          c.vehicleIds.at(-1) === g.vehicleId,
      )) ||
    (g.phase === 'announced') === placed
  )
    throw Error('Ungültiger Expressgutwagen.');
}
