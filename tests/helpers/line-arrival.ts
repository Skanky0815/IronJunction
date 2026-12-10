import type { GameState, ServiceId } from '../../src/shared/types';
import { portalById } from '../../src/simulation/portals';
import { virtualLength } from '../../src/simulation/virtual-line';
import { consistLength } from '../../src/simulation/track';

export function arrivedNow(s: GameState, service: ServiceId) {
  const t = s[service];
  const c = s.consists.find((c) => c.id === t?.consistId);
  if (!t || !c?.offstage) return;
  t.nextDue = Math.min(t.nextDue, s.time - 1);
  t.availableAt = Math.min(t.availableAt, s.time - 1);
  const lineId = portalById(s.network, c.offstage).lineId;
  const line = s.lineBlocks.find((l) => l.id === lineId)!;
  line.offers = line.offers.filter((o) => o.consistId !== c.id);
  if (line.trains.some((x) => x.consistId === c.id)) return;
  line.direction = 'inbound';
  const tails = line.trains.map(
    (x) =>
      x.position -
      consistLength(
        s,
        s.consists.find((o) => o.id === x.consistId)!,
      ) -
      10,
  );
  line.trains.push({
    consistId: c.id,
    direction: 'inbound',
    position: Math.min(virtualLength(s, lineId), ...tails),
    speed: 0,
  });
}

export function dueNow(s: GameState, service: ServiceId) {
  const t = s[service];
  if (!t) return;
  t.nextDue = Math.min(t.nextDue, s.time - 1);
  t.availableAt = Math.min(t.availableAt, s.time - 1);
}

export function grantOffers(s: GameState) {
  for (const line of s.lineBlocks)
    for (const o of line.offers) o.granted = true;
  return false;
}
