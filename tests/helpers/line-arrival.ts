import type { GameState, ServiceId } from '../../src/shared/types';
import { inboundRun } from '../../src/simulation/line-run';

export function arrivedNow(s: GameState, service: ServiceId) {
  const t = s[service];
  const c = s.consists.find((c) => c.id === t?.consistId);
  if (!t || !c?.offstage) return;
  const departAt = s.time - inboundRun(s, c, c.offstage).seconds - 1;
  t.nextDue = Math.min(t.nextDue, departAt);
  t.availableAt = Math.min(t.availableAt, departAt);
}
