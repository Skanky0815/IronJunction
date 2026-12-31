import { signalName } from '../shared/signal-labels';
import { CHARACTERS } from '../shared/characters';
import type {
  Consist,
  GameState,
  ShuntStep,
  ShuntingOrder,
} from '../shared/types';
import { driverCall, radio, voiced } from './radio';
import { blockingTrain } from './waiting-radio';
import { vehiclePoses } from './track';

function destination(s: GameState, c: Consist, step: ShuntStep) {
  if (step.kind === 'drive') return step.edgeId;
  if ('site' in step) return step.site;
  if (step.kind !== 'couple')
    return c.journey?.final?.edgeId ?? c.journey?.edgeId ?? '';
  const wagons = vehiclePoses(s).filter(
    (p) => !p.offstage && step.wagonIds.includes(p.id),
  );
  return wagons.length === step.wagonIds.length &&
    wagons.every((p) => p.edgeId === wagons[0].edgeId)
    ? wagons[0].edgeId
    : '';
}

function request(s: GameState, c: Consist, o: ShuntingOrder, signalId: string) {
  const edgeId = destination(s, c, o.steps[o.current]);
  if (o.wait?.signalId === signalId && o.wait.edgeId === edgeId) return;
  o.wait = { signalId, edgeId };

  const target =
    s.network.edges[edgeId]?.name.replace(/^(Gleis [^ ]+) · .*$/, '$1') ?? '';
  const call = driverCall(s, c, [{ kind: 'signal', id: signalId }]);
  const name = call.speaker
    ? CHARACTERS[call.speaker].name.split(' ')[0]
    : undefined;
  const loco = s.vehicles[o.locomotiveId].number.split(' · ')[0];
  const intro = name ? `Hier ${name} auf der ${loco}.` : `Hier die ${loco}.`;
  const signal = signalName(s.network, signalId);
  const line = voiced(call, 'shunt-route', { intro, signal, target });
  radio(
    s,
    line,
    `${intro} Ich stehe an ${signal}${target ? ` und möchte nach ${target}` : ''}.`,
  );
}

export function shuntingHalt(s: GameState, c: Consist, signalId: string) {
  const order = s.shunting.find(
    (o) => o.status === 'running' && c.vehicleIds.includes(o.locomotiveId),
  );
  if (!order || c.movementMode !== 'shunt') return false;
  if (s.interlockingMode === 'manual' && !(c.journey && blockingTrain(s, c)))
    request(s, c, order, signalId);
  return true;
}
