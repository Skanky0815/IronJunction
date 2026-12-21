import type { GameState, ShuntingOrder } from '../shared/types';
import { ownVehicle } from '../simulation/prices';
import { validSteps } from '../simulation/shunting-plan';
import { shape } from './save-shape';

const STATUSES = ['ready', 'running', 'paused', 'done', 'cancelled'];
const template = {
  locomotiveId: '',
  current: 0,
  started: false,
  reported: false,
  status: '',
  reason: '',
};

function invalidDispatch(s: GameState, o: ShuntingOrder) {
  const { wait, dispatch } = o;
  if (
    wait !== undefined &&
    (!shape(wait, { signalId: '', edgeId: '' }) ||
      !s.network.signals.some((sig) => sig.id === wait.signalId) ||
      (wait.edgeId !== '' && !Object.hasOwn(s.network.edges, wait.edgeId)))
  )
    return true;
  if (dispatch === undefined) return false;
  return (
    !shape(dispatch, { goal: '', orderIds: [''], retryAt: 0 }) ||
    !['deliver', 'form'].includes(dispatch.goal) ||
    dispatch.retryAt < 0 ||
    !dispatch.orderIds.length ||
    dispatch.orderIds.some((id) => !id) ||
    new Set(dispatch.orderIds).size !== dispatch.orderIds.length
  );
}

function invalidOrder(s: GameState, o: ShuntingOrder) {
  const v = s.vehicles[o.locomotiveId];
  return (
    !shape(o, template) ||
    (o.beforeCab !== undefined &&
      (!Array.isArray(o.beforeCab) ||
        !o.beforeCab.includes(o.locomotiveId) ||
        o.beforeCab.some((id) => typeof id !== 'string') ||
        new Set(o.beforeCab).size !== o.beforeCab.length)) ||
    v?.kind !== 'locomotive' ||
    !ownVehicle(v) ||
    !validSteps(s, o.steps) ||
    invalidDispatch(s, o) ||
    !STATUSES.includes(o.status) ||
    !Number.isInteger(o.current) ||
    o.current < 0 ||
    o.current > o.steps.length ||
    (o.status === 'done') !== (o.current === o.steps.length) ||
    (o.started && o.status !== 'running')
  );
}

function invalidPermits(s: GameState) {
  const keys = s.shuntPermits.map((p) => `${p.consistId}/${p.markerId}`);
  return (
    new Set(keys).size !== keys.length ||
    s.shuntPermits.some(
      (p) =>
        !s.consists.some((c) => c.id === p.consistId) ||
        !s.network.stopMarkers.some(
          (m) => m.id === p.markerId && m.kind === 'shuntLimit',
        ),
    )
  );
}

export function validateShunting(s: GameState) {
  const ids = s.shunting.map((o) => o?.locomotiveId);
  if (
    new Set(ids).size !== ids.length ||
    s.shunting.some((o) => invalidOrder(s, o))
  )
    throw Error('Ungültiger Rangierauftrag.');
  if (invalidPermits(s)) throw Error('Ungültige Rangierfreigabe.');
}
