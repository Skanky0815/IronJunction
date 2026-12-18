import { slagPitSpan } from './slag-pit';
import { sandSite } from './sand-service';
import type { Command, Consist, GameState, ShuntStep } from '../shared/types';
import type { ServiceStep } from '../shared/shunting-types';
import { waterCraneSites } from './water-cranes';
import { coalCraneSites } from './coal-sites';
import { workshopSpan, workshopKind } from './workshop-goal';

export const serviceStep = (step: ShuntStep): step is ServiceStep =>
  step.kind === 'smokebox' ||
  step.kind === 'deslag' ||
  step.kind === 'sand' ||
  step.kind === 'water' ||
  step.kind === 'coal' ||
  step.kind === 'repair';

export function validServiceStep(s: GameState, step: ServiceStep) {
  if (step.kind === 'deslag')
    return !!step.craneId && slagPitSpan(s.network)?.edgeId === step.craneId;
  if (step.kind === 'sand') return sandSite(s.network)?.id === step.craneId;
  if (step.kind === 'repair' || step.kind === 'smokebox')
    return (
      !!step.craneId &&
      workshopKind(step.craneId) === step.kind &&
      !!workshopSpan(s.network, step.craneId)
    );
  const sites =
    step.kind === 'water'
      ? waterCraneSites(s.network)
      : coalCraneSites(s.network);
  return sites.some((site) => site.id === step.craneId);
}

export function serviceCommand(step: ServiceStep, vehicleId: string): Command {
  if (step.kind === 'deslag') return { type: 'driveToSlagPit', vehicleId };
  if (step.kind === 'sand')
    return { type: 'driveToSand', vehicleId, craneId: step.craneId };
  if (step.kind === 'repair' || step.kind === 'smokebox')
    return { type: 'driveToWorkshop', vehicleId, edgeId: step.craneId };
  return step.kind === 'water'
    ? { type: 'driveToWaterCrane', vehicleId, craneId: step.craneId }
    : { type: 'driveToCoalCrane', vehicleId, craneId: step.craneId };
}

export function serviceProgress(s: GameState, c: Consist, moving: boolean) {
  const queued = s.workshop.queue.includes(c.vehicleIds[0]);
  if (moving || c.service || queued) return { wait: c.status };
  return c.stopReason === 'manual'
    ? ('interrupted' as const)
    : ('done' as const);
}
