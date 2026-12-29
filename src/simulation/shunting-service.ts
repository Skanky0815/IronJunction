import { connectedSandTower } from './sand-service';
import { servedAlone } from './locomotive-condition';
import { overSlagPit } from './slag-pit';
import { inDepot } from './service';
import { connectedWaterCrane } from './water-cranes';
import { connectedCoalCrane } from './coal-sites';
import { serviceStepFor } from './service-sites';
import type { Command, Consist, GameState, ShuntStep } from '../shared/types';
import type { ServiceStep } from '../shared/shunting-types';
export const serviceStep = (step: ShuntStep): step is ServiceStep =>
  step.kind === 'smokebox' ||
  step.kind === 'deslag' ||
  step.kind === 'sand' ||
  step.kind === 'water' ||
  step.kind === 'coal' ||
  step.kind === 'repair';

export function validServiceStep(s: GameState, step: ServiceStep) {
  return !!serviceStepFor(s.network, step.kind, step.craneId);
}

export function serviceCommand(step: ServiceStep, vehicleId: string): Command {
  if (step.kind === 'deslag')
    return { type: 'driveToSlagPit', vehicleId, edgeId: step.craneId };
  if (step.kind === 'sand')
    return { type: 'driveToSand', vehicleId, craneId: step.craneId };
  if (step.kind === 'repair' || step.kind === 'smokebox')
    return { type: 'driveToWorkshop', vehicleId, edgeId: step.craneId };
  return step.kind === 'water'
    ? { type: 'driveToWaterCrane', vehicleId, craneId: step.craneId }
    : { type: 'driveToCoalCrane', vehicleId, craneId: step.craneId };
}

export function serviceProgress(
  s: GameState,
  c: Consist,
  moving: boolean,
  step: ServiceStep,
) {
  const queued = s.workshop.queue.includes(c.vehicleIds[0]);
  if (moving || c.service || queued) return { wait: c.status };
  const reached = atServiceSite(s, c, step);
  return !reached || c.stopReason === 'manual'
    ? ('interrupted' as const)
    : ('done' as const);
}

function atServiceSite(s: GameState, train: Consist, step: ServiceStep) {
  const c = servedAlone(s, train);
  const id = c.vehicleIds[0],
    target = step.craneId;
  switch (step.kind) {
    case 'water':
      return connectedWaterCrane(s, id)?.site.id === target;
    case 'coal':
      return connectedCoalCrane(s, id)?.id === target;
    case 'sand':
      return connectedSandTower(s, id)?.site.id === target;
    case 'deslag':
      return overSlagPit(s, c, target);
    case 'repair':
    case 'smokebox':
      return inDepot(s, c, target);
  }
}
