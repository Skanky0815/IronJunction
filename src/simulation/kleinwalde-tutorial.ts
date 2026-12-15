import type { GameState } from '../shared/types';
import { applyCommand, emit, tick } from './engine';
import { KW_LINE } from './kleinwalde-line';
import { atExit, exitGoal, portalById } from './portals';
import { signalAspect } from './signalling';
import { locate } from './track';
import { archiveTraffic, releaseTraffic } from './traffic';

function passengerTrain(s: GameState) {
  const c = s.consists.find((part) => part.vehicleIds[0] === 't11-01');
  if (
    !c ||
    c.offstage ||
    c.movementMode !== 'train' ||
    c.journey ||
    c.target !== null ||
    c.speed
  )
    return null;
  if (
    c.vehicleIds.length !== 3 ||
    !c.vehicleIds.slice(1).every((id) => s.vehicles[id].kind === 'coach')
  )
    return null;
  return c;
}

export function tickKleinwaldeTutorial(s: GameState, dt?: number) {
  tick(s, dt);
  if (s.paused || s.interlockingMode !== 'manual') return;
  const c = passengerTrain(s);
  if (!c) return;
  const front = locate(s.network, c.path, c.head);
  if (front.direction !== -1) return;
  const portal = portalById(s.network, KW_LINE);
  if (atExit(s.network, portal, front)) {
    if (releaseTraffic(s, c) && archiveTraffic(s, c, KW_LINE))
      emit(
        s,
        'Der Personenzug hat Kleinwalde Richtung Lindenau verlassen.',
        'success',
      );
    return;
  }
  if (front.edgeId !== 'platform' || signalAspect(s, 'P') !== 'proceed') return;
  const line = s.lineBlocks.find((l) => l.id === KW_LINE);
  if (line?.direction !== 'outbound' || !line.accepted.includes(c.id)) return;
  applyCommand(
    s,
    { type: 'driveTo', consistId: c.id, ...exitGoal(s.network, portal) },
    true,
  );
}
